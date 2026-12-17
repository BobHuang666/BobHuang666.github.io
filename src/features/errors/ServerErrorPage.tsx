import { uiText } from '@/data/uiText';
import { ErrorState } from '@/shared/components/ui/ErrorState';

/** /500 —— 服务端/资源异常时的静态兜底页，与路由级错误边界共用同一视图 */
const ServerErrorPage = () => (
  <ErrorState
    code="500"
    title={uiText.errors.failed}
    description={uiText.errors.failedDescription}
  />
);

export default ServerErrorPage;
