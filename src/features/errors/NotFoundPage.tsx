import { uiText } from '@/data/uiText';
import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';
import BallGame from './components/BallGame';

/** 404 页：大字标题 + 弹弹球小游戏 + 返回入口 */
const NotFoundPage = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center gap-0">
      <div className="relative">
        <h1 className="text-[120px] md:text-[180px] font-extrabold leading-none text-gradient-brand select-none">
          404
        </h1>
      </div>
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
        {uiText.errors.missing}
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md">
        {uiText.errors.missingDescription}
      </p>

      <div className="mb-8 w-full flex justify-center">
        <BallGame />
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4 mr-2" /> {uiText.common.backHome}
        </Link>
        <Link
          to="/blog"
          className="btn-outline text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950"
        >
          <Compass className="h-4 w-4 mr-2" /> {uiText.home.readBlog}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
