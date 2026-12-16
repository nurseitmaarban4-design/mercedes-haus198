import { Link } from 'react-router-dom';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Страница не найдена');
  return (
    <section className="container-x flex min-h-[80svh] flex-col justify-center pt-[var(--header-h)]">
      <p className="eyebrow">Fig. 404</p>
      <h1 className="display mt-6 text-[clamp(3rem,9vw,8rem)]">Дорога<br />обрывается</h1>
      <p className="mt-6 max-w-md text-muted">Такой страницы нет. Возможно, автомобиль уже покинул коллекцию.</p>
      <Link to="/" className="btn btn-primary mt-10 w-fit">На главную</Link>
    </section>
  );
}
