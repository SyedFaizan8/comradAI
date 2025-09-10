import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';
import '../index.css';

export default function Markdown({ value }: { value: string }) {
    return (
        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
            {value}
        </ReactMarkdown>
    );
}
