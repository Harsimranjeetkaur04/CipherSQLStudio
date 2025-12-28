import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ value, onChange, language = 'sql' }) => {
    const editorRef = useRef(null);

    const [theme, setTheme] = useState(
        document.documentElement.getAttribute('data-theme') === 'light'
            ? 'vs'
            : 'vs-dark'
    );

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setTheme(
                document.documentElement.getAttribute('data-theme') === 'light'
                    ? 'vs'
                    : 'vs-dark'
            );
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        });

        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        const handleResize = () => editorRef.current?.layout();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <Editor
            height="100%"
            language={language}
            value={value}
            theme={theme}
            onChange={onChange}
            onMount={(editor) => {
                editorRef.current = editor;
                editor.layout();
            }}
            options={{
                minimap: { enabled: false },
                fontSize: 14,
                scrollBeyondLastLine: false,
                automaticLayout: false,
            }}
        />
    );
};

export default CodeEditor;
