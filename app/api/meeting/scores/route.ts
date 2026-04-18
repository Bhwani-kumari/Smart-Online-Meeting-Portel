import { NextResponse } from 'next/server';

interface ScoreRequest {
  topic: string;
  transcript: string;
}

interface ScoreEntry {
  participantName: string;
  relevanceScore: number;
  matchedWords: number;
  totalWords: number;
  details: string;
}

const computeScoreEntries = (topic: string, transcript: string): ScoreEntry[] => {
  const normalizedTopic = topic.trim().toLowerCase();
  const keywords = normalizedTopic
    .split(/\W+/)
    .filter(Boolean)
    .map((keyword) => keyword.toLowerCase());

  const speakerData: Record<string, { words: number; matches: number; details: string }> = {};

  const addSpeakerLine = (name: string, sentence: string) => {
    const words = sentence.split(/\s+/).filter(Boolean).length;
    const sentenceLower = sentence.toLowerCase();
    const matches = keywords.reduce((sum, keyword) => {
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\b`, 'gi');
      const count = (sentenceLower.match(regex) || []).length;
      return sum + count;
    }, 0);

    if (!speakerData[name]) {
      speakerData[name] = { words: 0, matches: 0, details: '' };
    }

    speakerData[name].words += words;
    speakerData[name].matches += matches;
    speakerData[name].details += sentence.trim() ? `${sentence.trim()} ` : '';
  };

  transcript.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\[.*?\]\s*(.+?):\s*(.*)$/);
    if (match) {
      addSpeakerLine(match[1].trim(), match[2].trim());
    } else {
      const cleaned = line.trim();
      if (cleaned) {
        addSpeakerLine('Unknown', cleaned);
      }
    }
  });

  return Object.entries(speakerData).map(([name, data]) => {
    const baseScore = data.words > 0 ? Math.round((data.matches / data.words) * 100) : 0;
    const relevanceScore = Math.min(100, Math.round(Math.max(baseScore, data.matches * 10)));

    return {
      participantName: name,
      relevanceScore,
      matchedWords: data.matches,
      totalWords: data.words,
      details: data.details.trim(),
    };
  });
};

export async function POST(request: Request) {
  try {
    const { topic, transcript } = (await request.json()) as ScoreRequest;

    if (!topic || transcript == null) {
      return NextResponse.json({ error: 'Missing topic or transcript' }, { status: 400 });
    }

    const scores = computeScoreEntries(topic, transcript);
    return NextResponse.json({ success: true, scores });
  } catch (error) {
    console.error('Score generation error:', error);
    return NextResponse.json({ error: 'Failed to compute scores' }, { status: 500 });
  }
}
