import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { blogMeta } from '@/data/blog';
import { getBookmark, saveBookmark } from '@/utils/bookmark';

export function ResumeReading() {
  const [mark, setMark] = useState(getBookmark);
  const post = blogMeta.find((item) => item.id === mark?.id);
  if (!post || !mark) return null;
  return (
    <div className="resume-reading">
      <Link to={'/blog/' + post.id} state={{ resume: mark.ratio }}>
        继续阅读《{post.title}》 · {Math.round(mark.ratio * 100)}%
      </Link>
      <button
        type="button"
        aria-label="清除阅读记录"
        onClick={() => {
          saveBookmark(null);
          setMark(null);
        }}
      >
        <X size={18} />
      </button>
    </div>
  );
}
