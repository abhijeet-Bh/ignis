import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { marked } from 'marked';

// Strip emojis
const stripEmojis = (str) => {
  if (!str) return '';
  return str
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '')
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '')
    .replace(/[\u{1F900}-\u{1F9FF}]/gu, '')
    .replace(/[\u{2600}-\u{26FF}]/gu, '')
    .replace(/[\u{2700}-\u{27BF}]/gu, '')
    .replace(/[\u{FE0F}]/gu, '')
    .trim();
};

const formatTime = (secs) => {
  if (!secs) return '';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
};

const formatDate = (d) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.6,
    color: '#1a1a1a',
    paddingTop: 72,
    paddingBottom: 90,
    paddingLeft: 72,
    paddingRight: 72,
  },
  // Header block
  chapterLabel: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 24,
    color: '#111111',
    marginBottom: 6,
  },
  metaLine: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#777777',
    marginBottom: 20,
  },
  // Horizontal rule
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: '#dddddd',
    marginBottom: 16,
  },
  // Meta info table
  metaRow: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  metaKey: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: '#555555',
    width: 130,
  },
  metaVal: {
    fontFamily: 'Times-Roman',
    fontSize: 10,
    color: '#222222',
    flex: 1,
  },
  metaValMono: {
    fontFamily: 'Courier',
    fontSize: 10,
    color: '#222222',
    flex: 1,
  },
  // Categories
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 20,
  },
  categoryTag: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#555555',
    marginRight: 8,
    marginBottom: 4,
  },
  // Sections
  sectionHeader: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 13,
    color: '#111111',
    marginTop: 20,
    marginBottom: 3,
  },
  sectionRule: {
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    marginBottom: 10,
  },
  // Markdown elements
  para: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.7,
    color: '#1a1a1a',
    marginBottom: 9,
  },
  h1: { fontFamily: 'Helvetica-Bold', fontSize: 18, color: '#111', marginBottom: 8, marginTop: 14 },
  h2: { fontFamily: 'Helvetica-Bold', fontSize: 15, color: '#222', marginBottom: 6, marginTop: 12 },
  h3: { fontFamily: 'Helvetica-Bold', fontSize: 12, color: '#333', marginBottom: 5, marginTop: 10 },
  codeBlock: {
    fontFamily: 'Courier',
    fontSize: 9,
    color: '#1a1a1a',
    backgroundColor: '#f6f8fa',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 12,
    paddingRight: 12,
    marginBottom: 10,
    lineHeight: 1.5,
  },
  listItemRow: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 10,
  },
  listBullet: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    width: 16,
    color: '#555',
  },
  listText: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.6,
    color: '#1a1a1a',
    width: 426,  // fixed width = page content width (595 - 72 - 72 - 10 - 16 + epsilon)
  },
  quoteBlock: {
    paddingLeft: 12,
    marginBottom: 10,
  },
  quoteText: {
    fontFamily: 'Times-Italic',
    fontSize: 11,
    color: '#555555',
    lineHeight: 1.6,
  },
  // Footer (inline at bottom of content, not absolute)
  footerRule: {
    borderBottomWidth: 1,
    borderBottomColor: '#dddddd',
    marginTop: 30,
    marginBottom: 6,
  },
  footerText: {
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#aaaaaa',
    textAlign: 'center',
  },
});

// ─── Collapse tokens to plain string ─────────────────────────────────────────
const tokensToString = (tokens) => {
  if (!tokens) return '';
  return tokens.map(t => t.tokens ? tokensToString(t.tokens) : (t.text || '')).join('');
};

// ─── Render inline tokens as <Text> spans (safe nesting) ─────────────────────
const Inline = ({ tokens }) => {
  if (!tokens) return null;
  return (
    <>
      {tokens.map((tok, i) => {
        switch (tok.type) {
          case 'strong':
            return <Text key={i} style={{ fontFamily: 'Helvetica-Bold' }}>{tokensToString(tok.tokens)}</Text>;
          case 'em':
            return <Text key={i} style={{ fontFamily: 'Times-Italic' }}>{tokensToString(tok.tokens)}</Text>;
          case 'codespan':
            return <Text key={i} style={{ fontFamily: 'Courier', fontSize: 10, color: '#c7254e' }}>{tok.text}</Text>;
          case 'link':
            return <Text key={i} style={{ color: '#1a73e8' }}>{tokensToString(tok.tokens)}</Text>;
          default:
            return <Text key={i}>{tok.text || ''}</Text>;
        }
      })}
    </>
  );
};

// ─── Render a single top-level markdown token ─────────────────────────────────
const MdToken = ({ token, index }) => {
  switch (token.type) {
    case 'heading': {
      const st = token.depth === 1 ? S.h1 : token.depth === 2 ? S.h2 : S.h3;
      return <Text style={st}>{tokensToString(token.tokens)}</Text>;
    }
    case 'paragraph':
      return <Text style={S.para}><Inline tokens={token.tokens} /></Text>;
    case 'code':
      return <View style={S.codeBlock}><Text style={{ fontFamily: 'Courier', fontSize: 9 }}>{token.text}</Text></View>;
    case 'list':
      return (
        <View style={{ marginBottom: 10 }}>
          {token.items.map((item, i) => (
            <View key={i} style={S.listItemRow}>
              <Text style={S.listBullet}>{token.ordered ? `${i + 1}.` : '\u2022'}</Text>
              <Text style={S.listText}>{tokensToString(item.tokens)}</Text>
            </View>
          ))}
        </View>
      );
    case 'blockquote':
      return (
        <View style={S.quoteBlock}>
          <Text style={S.quoteText}>{tokensToString(token.tokens || [])}</Text>
        </View>
      );
    case 'space':
      return null;
    default:
      return token.text ? <Text style={S.para}>{token.text}</Text> : null;
  }
};

// ─── Render markdown body ─────────────────────────────────────────────────────
const MdBody = ({ content }) => {
  if (!content) return <Text style={{ ...S.para, color: '#999' }}>Nothing recorded.</Text>;
  const tokens = marked.lexer(stripEmojis(content), { gfm: true, breaks: true });
  return (
    <View>
      {tokens.map((token, i) => <MdToken key={i} token={token} index={i} />)}
    </View>
  );
};

// ─── Section block ────────────────────────────────────────────────────────────
const Section = ({ title, content }) => {
  if (!content) return null;
  return (
    <View style={{ marginBottom: 4 }}>
      <Text style={S.sectionHeader}>{title}</Text>
      <View style={S.sectionRule} />
      <MdBody content={content} />
    </View>
  );
};

// ─── Document ─────────────────────────────────────────────────────────────────
export default function DSAEntryExportTemplate({ entry, diff }) {
  if (!entry) return null;

  const cleanTitle = stripEmojis(entry.title || '');
  const metaParts = [entry.platform, entry.difficulty, entry.status, entry.resource_type]
    .filter(Boolean)
    .join('  \u2022  ');

  return (
    <Document title={cleanTitle} author="Ignis">
      <Page size="A4" style={S.page} wrap>

        {/* ── Chapter label ── */}
        <Text style={S.chapterLabel}>Ignis Preparation Notes</Text>

        {/* ── Title ── */}
        <Text style={S.title}>{cleanTitle}</Text>

        {/* ── Single meta line ── */}
        {metaParts ? <Text style={S.metaLine}>{metaParts}</Text> : null}

        {/* ── Divider ── */}
        <View style={S.hr} />

        {/* ── Metadata rows ── */}
        {entry.solved_at ? (
          <View style={S.metaRow}>
            <Text style={S.metaKey}>Date</Text>
            <Text style={S.metaVal}>{formatDate(entry.solved_at)}</Text>
          </View>
        ) : null}
        {entry.time_taken > 0 ? (
          <View style={S.metaRow}>
            <Text style={S.metaKey}>Duration</Text>
            <Text style={S.metaVal}>{formatTime(entry.time_taken)}</Text>
          </View>
        ) : null}
        {entry.time_complexity ? (
          <View style={S.metaRow}>
            <Text style={S.metaKey}>Time Complexity</Text>
            <Text style={S.metaValMono}>{entry.time_complexity}</Text>
          </View>
        ) : null}
        {entry.space_complexity ? (
          <View style={S.metaRow}>
            <Text style={S.metaKey}>Space Complexity</Text>
            <Text style={S.metaValMono}>{entry.space_complexity}</Text>
          </View>
        ) : null}
        {entry.rating > 0 ? (
          <View style={S.metaRow}>
            <Text style={S.metaKey}>Rating</Text>
            <Text style={S.metaVal}>{'★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating)}</Text>
          </View>
        ) : null}

        {/* ── Category tags ── */}
        {entry.category?.length > 0 ? (
          <View style={S.categoryRow}>
            {entry.category.map((cat) => (
              <Text key={cat} style={S.categoryTag}>[{cat}]</Text>
            ))}
          </View>
        ) : null}

        {/* ── Content sections ── */}
        <Section
          title={entry.type === 'DSA' ? 'Problem Description' : 'Requirements'}
          content={entry.problem_description}
        />
        <Section
          title={entry.type === 'DSA' ? 'Approach & Notes' : 'Notes'}
          content={entry.approach || entry.notes}
        />
        <Section title="Key Learnings" content={entry.key_learnings} />
        <Section title="Test Cases" content={entry.test_cases} />

        {/* ── Footer ── */}
        <View style={S.footerRule} />
        <Text style={S.footerText}>
          {`Ignis Preparation Logs  \u2022  ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`}
        </Text>

      </Page>
    </Document>
  );
}
