import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  children: string;
}

export const MathText: React.FC<MathTextProps> = ({ children }) => {
  const html = React.useMemo(() => {
    if (!children) return '';
    let result = String(children);
    // Decode HTML entities that the AI sometimes emits inside LaTeX
    const decode = (s: string) =>
      s.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    
    // 1. $$...$$ display math
    result = result.replace(/\$\$([\s\S]+?)\$\$/g, (_m, f) => {
      try { return katex.renderToString(decode(f.trim()), { throwOnError: false, displayMode: true }); }
      catch { return f; }
    });
    
    // 2. $...$ inline math
    result = result.replace(/\$([\s\S]+?)\$/g, (_m, f) => {
      if (!f.trim()) return _m;
      try { return katex.renderToString(decode(f.trim()), { throwOnError: false }); }
      catch { return f; }
    });
    
    // 3. \(...\)
    result = result.replace(/\\\(([\s\S]+?)\\\)/g, (_m, f) => {
      try { return katex.renderToString(decode(f.trim()), { throwOnError: false }); }
      catch { return f; }
    });
    
    result = result.replace(/\n/g, '<br>');
    return result;
  }, [children]);

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

export default MathText;
