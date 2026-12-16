"""Convert a (Real-ESRGAN family) ncnn model to ONNX without the onnx package: hand-written protobuf."""
import struct, sys, numpy as np

def varint(n):
    out = b''
    n &= (1 << 64) - 1
    while True:
        b = n & 0x7f; n >>= 7
        if n: out += bytes([b | 0x80])
        else: return out + bytes([b])
def key(f, wt): return varint((f << 3) | wt)
def f_int(f, v): return key(f, 0) + varint(v)
def f_bytes(f, b): return key(f, 2) + varint(len(b)) + b
def f_str(f, s): return f_bytes(f, s.encode())
def f_float(f, v): return key(f, 5) + struct.pack('<f', v)

def attr_i(n, v): return f_str(1, n) + f_int(3, v) + f_int(20, 2)
def attr_f(n, v): return f_str(1, n) + f_float(2, v) + f_int(20, 1)
def attr_s(n, v): return f_str(1, n) + f_bytes(4, v.encode()) + f_int(20, 3)
def attr_ints(n, vs): return f_str(1, n) + b''.join(f_int(8, v) for v in vs) + f_int(20, 7)
def node(op, ins, outs, name, attrs=()):
    b = b''.join(f_str(1, i) for i in ins) + b''.join(f_str(2, o) for o in outs) + f_str(3, name) + f_str(4, op)
    return b + b''.join(f_bytes(5, a) for a in attrs)
def tensor(name, arr):
    arr = np.ascontiguousarray(arr, dtype=np.float32)
    return b''.join(f_int(1, d) for d in arr.shape) + f_int(2, 1) + f_str(8, name) + f_bytes(9, arr.tobytes())
def valueinfo(name, dims):
    dimb = b''.join(f_bytes(1, f_int(1, d) if isinstance(d, int) else f_str(2, d)) for d in dims)
    tt = f_int(1, 1) + f_bytes(2, dimb)
    return f_str(1, name) + f_bytes(2, f_bytes(1, tt))

def convert(param, binf, out):
    lines = open(param).read().split('\n')[2:]
    data = open(binf, 'rb').read(); off = [0]
    def read_raw(n):
        a = np.frombuffer(data, np.float32, n, off[0]); off[0] += 4 * n; return a
    def read_w(n):
        flag = struct.unpack('<I', data[off[0]:off[0] + 4])[0]; off[0] += 4
        if flag == 0x01306B47:
            a = np.frombuffer(data, np.float16, n, off[0]).astype(np.float32); off[0] += (n * 2 + 3) // 4 * 4; return a
        if flag == 0: return read_raw(n)
        raise ValueError(hex(flag))
    alias = {}; R = lambda n: alias.get(n, n)
    nodes, inits = [], []; inp = outp = None; k = [0]
    def const(v):
        k[0] += 1; nm = f'c{k[0]}'; inits.append(tensor(nm, np.array(v, np.float32))); return nm
    for ln in lines:
        t = ln.split()
        if not t: continue
        typ, name, ni, no = t[0], t[1], int(t[2]), int(t[3])
        ins = [R(x) for x in t[4:4 + ni]]; outs = t[4 + ni:4 + ni + no]
        p = {}
        for kv in t[4 + ni + no:]:
            a, b = kv.split('=', 1); p[int(a)] = b
        if typ == 'Input': inp = outs[0]; continue
        if typ == 'Split':
            for o in outs: alias[o] = ins[0]
            continue
        if typ == 'Convolution':
            co = int(p[0]); ks = int(p.get(1, 1)); nw = int(p[6]); ci = nw // (co * ks * ks)
            w = read_w(nw).reshape(co, ci, ks, ks); bias = read_raw(co) if p.get(5, '0') == '1' else None
            wn, bn = name + '_w', name + '_b'; inits.append(tensor(wn, w))
            cin = [ins[0], wn]
            if bias is not None: inits.append(tensor(bn, bias)); cin.append(bn)
            pad = int(p.get(4, 0)); act = int(p.get(9, 0))
            o = outs[0] if act == 0 else name + '_pre'
            nodes.append(node('Conv', cin, [o], name, [attr_ints('kernel_shape', [ks, ks]), attr_ints('pads', [pad] * 4)]))
            if act == 2:
                slope = float(p[-23310].split(',')[1]); nodes.append(node('LeakyRelu', [o], [outs[0]], name + '_act', [attr_f('alpha', slope)]))
            elif act == 1: nodes.append(node('Relu', [o], [outs[0]], name + '_act'))
            elif act: raise ValueError('act %d' % act)
        elif typ == 'PReLU':
            n = int(p[0]); s = read_raw(n).reshape(n, 1, 1); sn = name + '_s'; inits.append(tensor(sn, s))
            nodes.append(node('PRelu', [ins[0], sn], outs, name))
        elif typ == 'Concat':
            nodes.append(node('Concat', ins, outs, name, [attr_i('axis', 1)]))
        elif typ == 'Eltwise':
            assert p.get(0) == '1'
            co = [float(x) for x in p[-23301].split(',')[1:]] if -23301 in p else [1.0] * len(ins)
            terms = []
            for j, (x, c) in enumerate(zip(ins, co)):
                if c == 1.0: terms.append(x)
                else: m = f'{name}_m{j}'; nodes.append(node('Mul', [x, const(c)], [m], m)); terms.append(m)
            cur = terms[0]
            for j, x in enumerate(terms[1:]):
                o = outs[0] if j == len(terms) - 2 else f'{name}_s{j}'; nodes.append(node('Add', [cur, x], [o], f'{name}_a{j}')); cur = o
        elif typ == 'BinaryOp':
            assert p.get(0, '0') == '0'; nodes.append(node('Add', ins, outs, name))
        elif typ == 'Interp':
            assert p.get(0) == '1'
            sc = const([1, 1, float(p[1]), float(p[2])])
            nodes.append(node('Resize', [ins[0], '', sc], outs, name, [attr_s('mode', 'nearest'), attr_s('coordinate_transformation_mode', 'asymmetric'), attr_s('nearest_mode', 'floor')]))
        elif typ == 'PixelShuffle':
            nodes.append(node('DepthToSpace', ins, outs, name, [attr_i('blocksize', int(p[0])), attr_s('mode', 'CRD')]))
        else: raise ValueError(typ)
        outp = outs[-1]
    assert off[0] == len(data), (off[0], len(data))
    g = b''.join(f_bytes(1, n) for n in nodes) + f_str(2, 'g') + b''.join(f_bytes(5, i) for i in inits)
    g += f_bytes(11, valueinfo(inp, [1, 3, 'h', 'w'])) + f_bytes(12, valueinfo(outp, [1, 3, 'H', 'W']))
    model = f_int(1, 8) + f_str(2, 'ncnn2onnx') + f_bytes(7, g) + f_bytes(8, f_str(1, '') + f_int(2, 13))
    open(out, 'wb').write(model); print('ok', out, len(nodes), 'nodes')

if __name__ == '__main__': convert(*sys.argv[1:4])
