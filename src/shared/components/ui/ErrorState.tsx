/** 错误页视图（404/500 与错误边界共用） */
import { uiText } from '@/data/uiText';
import { Link, useInRouterContext } from 'react-router-dom';
import { Home, RotateCcw } from 'lucide-react';

interface Props {
  /** 大字号状态码，如 500 */
  code: string;
  title: string;
  description: string;
  /** 可选的技术细节（仅在错误边界捕获到时展示） */
  detail?: string;
  onBack?: () => void;
}

const backClass = 'btn-outline text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950';

export const ErrorState = ({ code, title, description, detail, onBack }: Props) => {
  const inRouter = useInRouterContext();
  const back = <><Home className="h-4 w-4 mr-2" aria-hidden="true" /> {uiText.common.backHome}</>;
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center gap-0">
      <div className="relative">
        <h1 className="text-[100px] md:text-[150px] font-extrabold leading-none text-gradient-brand select-none">
          {code}
        </h1>
      </div>
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
        {title}
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md">{description}</p>
      {detail && (
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-6 max-w-md break-words">{detail}</p>
      )}
      <div className="flex flex-wrap gap-3 justify-center">
        <button type="button" onClick={() => window.location.reload()} className="btn-primary">
          <RotateCcw aria-hidden="true" className="h-4 w-4 mr-2" /> {uiText.errors.retry}
        </button>
        {inRouter
          ? <Link to="/" onClick={onBack} className={backClass}>{back}</Link>
          : <a href={`${import.meta.env.BASE_URL}#/`} onClick={onBack} className={backClass}>{back}</a>}
      </div>
    </div>
  );
};
