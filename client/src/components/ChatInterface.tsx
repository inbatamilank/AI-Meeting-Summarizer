import { useState, useRef } from 'react';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/build/pdf';
import mammoth from 'mammoth';

GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs'; // worker will be served from public folder

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const OPENROUTER_API_KEY = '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'; // User's actual key
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

async function analyzeTranscriptWithOpenRouter(transcript: string) {
  // Use new model with large context window, no batching needed
  const prompt = `Summarize and extract tasks from this meeting transcript:\n${transcript}`;
  const body = {
    model: 'openai/gpt-3.5-turbo',
    messages: [
      { role: 'system', content: 'You are an AI meeting assistant for B2B teams.' },
      { role: 'user', content: prompt },
    ],
    max_tokens: 2000, // you can increase this for longer output
  };
  const res = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let errorText = await res.text();
    throw new Error(`API error: ${res.status} ${res.statusText}\n${errorText}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [liveIntervalId, setLiveIntervalId] = useState<number | null>(null);
  const [lastAnalysis, setLastAnalysis] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    // Simulate bot response
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      content: 'Analyzing your meeting...',
      sender: 'bot',
      timestamp: new Date(),
    };

    setTimeout(() => {
      setMessages((prev) => [...prev, botMessage]);
    }, 1000);
  };

  const handleAnalyzeTranscript = async () => {
    // Combine transcript from file and live voice
    const combinedTranscript = [transcript, liveTranscript].filter(Boolean).join(' ');
    if (!combinedTranscript.trim()) return;
    setIsAnalyzing(true);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        content: 'Analyzing transcript... Please wait.',
        sender: 'bot',
        timestamp: new Date(),
      },
    ]);
    try {
      const aiResult = await analyzeTranscriptWithOpenRouter(combinedTranscript);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          content: aiResult,
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
      setLastAnalysis(aiResult);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          content: `Error analyzing transcript. Please try again.\n${err?.message || err}`,
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
      console.error('Transcript analysis error:', err);
    }
    setIsAnalyzing(false);
  };

  // Start live meeting mode
  const handleStartLiveMeeting = () => {
    setLiveMode(true);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        content: '🔴 Live meeting analysis started.',
        sender: 'bot',
        timestamp: new Date(),
      },
    ]);
    // Periodically analyze transcript every 60 seconds
    const intervalId = window.setInterval(async () => {
      if (liveTranscript.trim()) {
        setIsAnalyzing(true);
        const aiResult = await analyzeTranscriptWithOpenRouter(liveTranscript);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            content: `Live Update:<br/>${aiResult}`,
            sender: 'bot',
            timestamp: new Date(),
          },
        ]);
        setIsAnalyzing(false);
      }
    }, 60000); // 60 seconds
    setLiveIntervalId(intervalId);
  };

  // End live meeting and summarize
  const handleEndLiveMeeting = async () => {
    setLiveMode(false);
    if (liveIntervalId) window.clearInterval(liveIntervalId);
    setIsAnalyzing(true);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        content: '🟢 Meeting ended. Generating final summary...',
        sender: 'bot',
        timestamp: new Date(),
      },
    ]);
    try {
      // Trim liveTranscript to last 500 words before analysis
      const trimmedLiveTranscript = liveTranscript.split(/\s+/).slice(-500).join(' ');
      const aiResult = await analyzeTranscriptWithOpenRouter(trimmedLiveTranscript);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          content: `Final Summary:<br/>${aiResult}`,
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
      setLastAnalysis(aiResult);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 3).toString(),
          content: `Error generating final summary. Please try again.\n${err?.message || err}`,
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
      console.error('Final summary error:', err);
    }
    setIsAnalyzing(false);
    setLiveTranscript('');
  };

  // Add transcript during live meeting
  const handleLiveTranscriptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLiveTranscript(e.target.value);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([lastAnalysis], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'meeting-analysis.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'txt') {
      const text = await file.text();
      setTranscript(text);
    } else if (ext === 'pdf') {
      const reader = new FileReader();
      reader.onload = async function () {
        try {
          const typedarray = new Uint8Array(reader.result as ArrayBuffer);
          const loadingTask = getDocument({ data: typedarray });
          const pdf = await loadingTask.promise;
          let text = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            text += content.items.map((item: any) => item.str).join(' ') + '\n';
          }
          setTranscript(text);
        } catch (err) {
          setTranscript('');
          alert('Failed to extract text from PDF. See console for details.');
          console.error('PDF extraction error:', err);
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (ext === 'docx') {
      const reader = new FileReader();
      reader.onload = async function () {
        try {
          const result = await mammoth.extractRawText({ arrayBuffer: reader.result as ArrayBuffer });
          setTranscript(result.value);
        } catch (err) {
          setTranscript('');
          alert('Failed to extract text from DOCX. See console for details.');
          console.error('DOCX extraction error:', err);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert('Unsupported file type. Please upload a .txt, .pdf, or .docx file.');
    }
  };

  // Start/stop speech recognition
  const handleMicToggle = () => {
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        // Only append final results to avoid duplication
        if (finalTranscript) {
          setLiveTranscript((prev) => prev + ' ' + finalTranscript);
        }
      };
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = (e: any) => {
        setIsRecording(false);
        alert('Speech recognition error: ' + e.error);
      };
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 600, mx: 'auto', my: 4 }}>
      <Card elevation={6} sx={{ p: 0, borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: '#f5f7fa', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ flex: 1 }}>
            <Button
              variant="outlined"
              color="secondary"
              component="label"
              sx={{ mb: 2 }}
            >
              Upload Transcript (txt, pdf, docx)
              <input
                type="file"
                accept=".txt,.pdf,.docx"
                hidden
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
            </Button>
            {!liveMode ? (
              <Stack spacing={2}>
                <TextField
                  label="Meeting Transcript"
                  multiline
                  minRows={4}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Paste or type your meeting transcript here..."
                  disabled={isAnalyzing}
                  variant="outlined"
                  fullWidth
                />
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAnalyzeTranscript}
                    disabled={isAnalyzing || !transcript.trim()}
                  >
                    Analyze Transcript
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={handleStartLiveMeeting}
                    disabled={isAnalyzing}
                  >
                    Start Live Meeting
                  </Button>
                </Stack>
              </Stack>
            ) : (
              <Stack spacing={2}>
                <TextField
                  label="Live Meeting Notes"
                  multiline
                  minRows={4}
                  value={liveTranscript}
                  onChange={handleLiveTranscriptChange}
                  placeholder="Type or paste live meeting notes here..."
                  disabled={isAnalyzing}
                  variant="outlined"
                  fullWidth
                />
                <Stack direction="row" spacing={2}>
                  <Button
                    variant={isRecording ? "contained" : "outlined"}
                    color={isRecording ? "primary" : "secondary"}
                    onClick={handleMicToggle}
                    disabled={isAnalyzing}
                  >
                    {isRecording ? "Stop Recording" : "Start Recording"}
                  </Button>
                  <Button
                    variant="contained"
                    color="error"
                    onClick={handleEndLiveMeeting}
                    disabled={isAnalyzing}
                  >
                    End Meeting & Summarize
                  </Button>
                </Stack>
              </Stack>
            )}
          </Box>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<FileDownloadIcon />}
            onClick={handleDownload}
            disabled={!lastAnalysis}
            sx={{ ml: 2 }}
          >
            Download Analysis
          </Button>
        </Box>
        <Divider />
        <Box sx={{ flex: 1, p: 3, bgcolor: '#fff', minHeight: 350, maxHeight: 350, overflowY: 'auto' }}>
          <Stack spacing={2}>
            {messages.map((message) => (
              <Box
                key={message.id}
                sx={{ display: 'flex', justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start' }}
              >
                <Stack direction={message.sender === 'user' ? 'row-reverse' : 'row'} spacing={2} alignItems="flex-start" maxWidth="80%">
                  <Avatar sx={{ bgcolor: message.sender === 'user' ? 'primary.main' : 'grey.300', color: message.sender === 'user' ? '#fff' : '#333', width: 40, height: 40 }}>
                    {message.sender === 'user' ? '👤' : '🤖'}
                  </Avatar>
                  <Paper elevation={2} sx={{ p: 2, borderRadius: 2, bgcolor: message.sender === 'user' ? 'primary.main' : 'grey.100', color: message.sender === 'user' ? '#fff' : '#333', minWidth: 180 }}>
                    <Typography variant="body2" dangerouslySetInnerHTML={{ __html: message.content.replace(/\n/g, '<br/>') }} />
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {message.timestamp.toLocaleTimeString()}
                    </Typography>
                  </Paper>
                </Stack>
              </Box>
            ))}
          </Stack>
        </Box>
        <Divider />
        <Box sx={{ p: 3, bgcolor: '#f5f7fa', borderTop: '1px solid #eee' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <Stack direction="row" spacing={2}>
              <TextField
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your meeting..."
                disabled={isAnalyzing}
                variant="outlined"
                fullWidth
              />
              <Button type="submit" variant="contained" color="primary" disabled={isAnalyzing}>
                Send
              </Button>
            </Stack>
          </form>
        </Box>
      </Card>
    </Box>
  );
}
