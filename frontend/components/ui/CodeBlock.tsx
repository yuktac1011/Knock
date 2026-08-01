interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
  maxHeight?: string;
}

export function CodeBlock({ code, language = 'rego', className, maxHeight = '400px' }: CodeBlockProps) {
  return (
    <div className={`rounded-lg overflow-hidden border border-gray-200 ${className ?? ''}`}>
      {language && (
        <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
          <span className="text-xs font-mono text-gray-400">{language}</span>
          <button
            onClick={() => navigator.clipboard.writeText(code)}
            className="text-xs text-gray-400 hover:text-white transition-colors"
          >
            Copy
          </button>
        </div>
      )}
      <pre
        className="bg-gray-900 text-gray-100 text-sm font-mono p-4 overflow-auto leading-relaxed"
        style={{ maxHeight }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
