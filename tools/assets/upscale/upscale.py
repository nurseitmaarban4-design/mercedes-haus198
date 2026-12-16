import onnxruntime as ort, numpy as np, cv2, sys, time
def load(m):
    so = ort.SessionOptions(); so.intra_op_num_threads = 2
    return ort.InferenceSession(m, so, providers=['CPUExecutionProvider'])
def run(sess, bgr, tile=192, pad=16):
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    h, w = rgb.shape[:2]; out = np.zeros((h * 4, w * 4, 3), np.float32)
    name = sess.get_inputs()[0].name
    for y in range(0, h, tile):
        for x in range(0, w, tile):
            y0, x0 = max(0, y - pad), max(0, x - pad); y1, x1 = min(h, y + tile + pad), min(w, x + tile + pad)
            t = rgb[y0:y1, x0:x1].transpose(2, 0, 1)[None]
            r = sess.run(None, {name: t})[0][0].transpose(1, 2, 0)
            th, tw = min(tile, h - y) * 4, min(tile, w - x) * 4
            out[y * 4:y * 4 + th, x * 4:x * 4 + tw] = r[(y - y0) * 4:(y - y0) * 4 + th, (x - x0) * 4:(x - x0) * 4 + tw]
    return cv2.cvtColor((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR)
if __name__ == '__main__':
    m, src, dst = sys.argv[1:4]; s = load(m); t = time.time()
    o = run(s, cv2.imread(src)); cv2.imwrite(dst, o); print(m, o.shape, round(time.time() - t, 1), 's')
