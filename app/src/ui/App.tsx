import { useEffect, useRef, useState } from "react"
import Markdown from "./components/AIMessage";

function App() {

  const [images, setImages] = useState<img[] | []>([]);
  const [liveData, setLiveData] = useState<string>('');
  const [response, setResponse] = useState<string[]>([]);
  const [show, setShow] = useState<string>('');
  const [transcription, setTranscription] = useState<string>('');

  const liveDataRef = useRef('');
  useEffect(() => { liveDataRef.current = liveData; }, [liveData]);

  useEffect(() => {
    const unsubStream = window.electron.onStream((chunk) => {
      boxRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      setLiveData((prev) => prev + chunk);
      setShow('Answering')
    });

    window.electron.streamEnd(() => {
      setResponse((prev) => {
        const newData = liveDataRef.current.trim();
        if (!newData || prev[prev.length - 1] === newData) return prev;
        return [...prev, newData];
      })
      setLiveData('')
      setShow('')
    });

    return () => { unsubStream?.(); }
  }, [])

  useEffect(() => {
    const unsub = window.electron.onMessage((data) => {
      setShow(data);
      setTimeout(() => { setShow('') }, 5000)
    });

    return () => { unsub(); }
  }, [])

  useEffect(() => {
    const unsubscribe = window.electron.screenShotCaptured((url: img) => {
      setImages((prevImages) => [...prevImages, { base64: url.base64, mimeType: url.mimeType }]);
    });

    return () => { unsubscribe() };
  }, []);

  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.electron.onClear((val: clear) => {
      switch (val) {
        case "clearChat":
          setResponse([]);
          setImages([]);
          setShow('');
          break;
        case "clearScreenshot":
          setImages([]);
          break;
        case "clearTranscription":
          setTranscription('');
          break;
        case "up":
          boxRef.current?.scrollBy({ top: -50, behavior: "smooth" });
          break;
        case "down":
          boxRef.current?.scrollBy({ top: 50, behavior: "smooth" });
          break;
        case "top":
          boxRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          break;
      }
    })
  }, []);

  useEffect(() => {
    const unsub = window.electron.pushTranscription((text: string) => {
      setTranscription(text);
    })
    return () => { unsub(); };
  }, [])

  const transcriptionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (transcriptionRef.current) {
      transcriptionRef.current.scrollTop = transcriptionRef.current.scrollHeight;
    }
  }, [transcription]);

  return (
    <div className='m-1 text-white flex flex-col gap-2 h-screen'>

      {/* Header Div */}
      <div className="flex flex-col p-2.5 gap-2.5 rounded-sm bg">
        <div className='flex justify-between'>
          <button className='px-2 py-1 rounded-md border border-black bg-yellow-500 text-black text-sm font-bold'>comradeAI.in</button>
          <button className='px-2 py-1 rounded-md border border-black bg-white text-black text-sm font-bold'>Hide (H)</button>
          <button className='px-2 py-1 rounded-md border border-black bg-red-400 text-black text-sm font-bold'>Exit (Q) </button>
        </div>
        {show.length > 1 && <div className='text-center text-2xl text-slate-300'>{show}<span className='dots'></span></div>}
        {images.length > 0 && (
          <div className='flex gap-6 flex-wrap border rounded p-1 relative'>
            {images.map(({ mimeType, base64 }, index) => (
              <img key={index} className="object-contain w-40 h-24 rounded" src={`data:${mimeType};base64,${base64}`} alt={`Screenshot ${index}`} />
            ))}
            <button className='absolute right-0 top-0 px-1.5 py-0.5 rounded-bl-md border border-black bg-white text-black text-sm font-bold'>Clear Screenshots (X)</button>
          </div>
        )}

        {/* transcription box */}
        {transcription.trim().length > 0 && (
          <div
            ref={transcriptionRef}
            className="text-sm border rounded max-h-32 overflow-y-auto relative"
          >
            <div className="whitespace-pre-wrap p-2 pb-0 ">
              {transcription}
            </div>
            <div className="sticky z-20 flex justify-end items-center">
              <button className="px-1.5 py-0.5 rounded-tl-md border text-sm font-bold text-black bg-white">
                Clear Transcription (T)
              </button>
            </div>
          </div>
        )}

        <div className='flex justify-between items-center'>
          <div>
            <button className='px-2 py-1 rounded-md border border-black bg-white text-black text-sm font-bold'>Screenshot (S)</button>
          </div>
          <span className='text-sm'>shortcut keys starts with CTRL+SHIFT+...</span>
          {(transcription.trim().length > 0 || images.length > 0) && <button className='px-2 py-1 rounded-md border border-black bg-green-400 text-black text-sm font-bold'>Answer (Enter)</button>}
        </div>
      </div>


      {/* Answer Div */}
      {(response.length > 0 || show === 'Answering') && <div ref={boxRef} className=' overflow-x-hidden overflow-y-auto p-4 rounded-md bg'>

        <div className="sticky top-0 z-30">
          <div className="absolute right-0 -top-2">
            <button
              className="px-1.5 py-0.5 rounded-md border text-sm font-bold text-black bg-white shadow"
            >
              Clear Chat (L)
            </button>
          </div>
        </div>

        <div className="sticky top-full z-30">
          <div className="absolute right-0 -bottom-1">
            <button
              className="px-1.5 py-0.5 rounded-md border text-sm font-bold text-black bg-white shadow"
            >
              ⤒ Top (Home)
            </button>
          </div>
        </div>

        {show === 'Answering' && <Markdown value={liveData} />}

        {[...response].reverse().map((res, ind) => (
          <div key={ind} className="pt-4 border-t-1 border-gray-500 mt-6">
            <div className="flex justify-between mb-2">
              <span className="text-xs text-slate-300">🧠 Response #{response.length - ind}</span>
              {((response.length - ind) === response.length) &&
                <button className="px-1.5 py-0.5 rounded-md border border-black bg-white text-black text-sm font-bold"> Copy #{response.length} (C)</button>
              }
            </div>
            <Markdown value={res} />
          </div>
        ))}
      </div>}

    </div >
  );
}

export default App