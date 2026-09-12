import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { marked } from 'marked';
import Prism from 'prismjs';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-kotlin';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-swift';

// ─── Helpers ──────────────────────────────────────────────────────────────────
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

// A4: 595pt wide. Margins: 72 each side. Content: 451pt.
// List text: 451 - 10(indent) - 16(bullet) = 425pt
const CONTENT_W = 451;
const LIST_TEXT_W = 425;

// ─── Stylesheet ───────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.65,
    color: '#1c1c1c',
    paddingTop: 68,
    paddingBottom: 80,
    paddingLeft: 72,
    paddingRight: 72,
  },

  // ── Header
  eyebrow: {
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  title: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 24,
    color: '#111111',
    lineHeight: 1.3,
    marginBottom: 6,
  },
  metaLine: {
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    color: '#777777',
    marginBottom: 20,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#dedede',
    marginBottom: 18,
  },

  // ── Metadata table
  metaBlock: {
    marginBottom: 20,
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  metaKey: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9.5,
    color: '#555555',
    width: 130,
    paddingTop: 1,
  },
  metaVal: {
    fontFamily: 'Times-Roman',
    fontSize: 10.5,
    color: '#222222',
    width: CONTENT_W - 130,
  },
  metaValMono: {
    fontFamily: 'Courier',
    fontSize: 10,
    color: '#1a5276',
    width: CONTENT_W - 130,
  },

  // ── Category tags
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 22,
  },
  categoryTag: {
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: '#555555',
    marginRight: 14,
    marginBottom: 4,
  },

  // ── Section headers
  sectionHeader: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 13,
    color: '#111111',
    marginTop: 20,
    marginBottom: 8,
  },
  sectionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#dedede',
    marginBottom: 12,
  },

  // ── Markdown body text
  para: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.72,
    color: '#1c1c1c',
    marginBottom: 9,
  },
  h1: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 16,
    color: '#111111',
    marginBottom: 6,
    marginTop: 14,
  },
  h2: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 13,
    color: '#222222',
    marginBottom: 5,
    marginTop: 12,
  },
  h3: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11.5,
    color: '#333333',
    marginBottom: 4,
    marginTop: 10,
  },

  // ── Code block — clean box, no colored bar
  codeWrap: {
    marginBottom: 12,
    backgroundColor: '#f7f7f7',
    borderWidth: 1,
    borderColor: '#e2e2e2',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 12,
    paddingRight: 10,
  },
  codeText: {
    fontFamily: 'Courier',
    fontSize: 9,
    color: '#1c1c1c',
    lineHeight: 1.55,
  },

  // ── List items
  listWrap: {
    marginBottom: 10,
  },
  listItemRow: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 10,
  },
  listBullet: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    color: '#444444',
    width: 16,
  },
  listText: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.65,
    color: '#1c1c1c',
    width: LIST_TEXT_W,
  },

  // ── Callout boxes (Note, Key Point, Did You Know, Warning)
  // Styled like real technical book callouts: bordered box, label at top
  calloutNote: {
    borderWidth: 1,
    borderColor: '#b0c4de',
    backgroundColor: '#f0f4fb',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 14,
    paddingRight: 14,
    marginBottom: 12,
  },
  calloutTip: {
    borderWidth: 1,
    borderColor: '#b5ccb5',
    backgroundColor: '#f2f8f2',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 14,
    paddingRight: 14,
    marginBottom: 12,
  },
  calloutWarning: {
    borderWidth: 1,
    borderColor: '#d4aa70',
    backgroundColor: '#fdf6ec',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 14,
    paddingRight: 14,
    marginBottom: 12,
  },
  calloutDyk: {
    borderWidth: 1,
    borderColor: '#f5a0a0',
    backgroundColor: '#fff5f5',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 14,
    paddingRight: 14,
    marginBottom: 12,
  },
  calloutQuote: {
    borderWidth: 1,
    borderColor: '#cccccc',
    backgroundColor: '#f9f9f9',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 14,
    paddingRight: 14,
    marginBottom: 12,
  },
  calloutLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  calloutLabelNote:    { fontFamily: 'Helvetica-Bold', fontSize: 8, textTransform: 'uppercase', letterSpacing: 1.2, color: '#1a4480' },
  calloutLabelTip:     { fontFamily: 'Helvetica-Bold', fontSize: 8, textTransform: 'uppercase', letterSpacing: 1.2, color: '#1a6b3a' },
  calloutLabelWarning: { fontFamily: 'Helvetica-Bold', fontSize: 8, textTransform: 'uppercase', letterSpacing: 1.2, color: '#7b341e' },
  calloutLabelDyk:     { fontFamily: 'Helvetica-Bold', fontSize: 8, textTransform: 'uppercase', letterSpacing: 1.2, color: '#9b1c1c' },

  calloutTextNote:    { fontFamily: 'Times-Italic', fontSize: 11, lineHeight: 1.65, color: '#1a3a6b' },
  calloutTextTip:     { fontFamily: 'Times-Italic', fontSize: 11, lineHeight: 1.65, color: '#14532d' },
  calloutTextWarning: { fontFamily: 'Times-Italic', fontSize: 11, lineHeight: 1.65, color: '#6b2a0e' },
  calloutTextDyk:     { fontFamily: 'Times-Italic', fontSize: 11, lineHeight: 1.65, color: '#7f1d1d' },

  calloutHeaderRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  calloutLabelText: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.5,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },

  // ── Footer
  footerRule: {
    borderBottomWidth: 1,
    borderBottomColor: '#dedede',
    marginTop: 30,
    marginBottom: 8,
  },
  footerText: {
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#aaaaaa',
    textAlign: 'center',
  },
});

// ─── Inline flattener ─────────────────────────────────────────────────────────
const tokensToString = (tokens) => {
  if (!tokens) return '';
  return tokens.map(t => t.tokens ? tokensToString(t.tokens) : (t.text || '')).join('');
};

// ─── Inline renderer ──────────────────────────────────────────────────────────
const Inline = ({ tokens }) => {
  if (!tokens) return null;
  return (
    <>
      {tokens.map((tok, i) => {
        switch (tok.type) {
          case 'strong':
            return <Text key={i} style={{ fontFamily: 'Helvetica-Bold', fontSize: 11 }}>{tokensToString(tok.tokens)}</Text>;
          case 'em':
            return <Text key={i} style={{ fontFamily: 'Times-Italic' }}>{tokensToString(tok.tokens)}</Text>;
          case 'codespan':
            return <Text key={i} style={{ fontFamily: 'Courier', fontSize: 10, color: '#8b0000' }}>{tok.text}</Text>;
          case 'link':
            return <Text key={i} style={{ color: '#1a5276' }}>{tokensToString(tok.tokens)}</Text>;
          default:
            return <Text key={i}>{tok.text || ''}</Text>;
        }
      })}
    </>
  );
};

// ─── Callout box parser + renderer ───────────────────────────────────────────
const parseCallout = (rawText) => {
  const t = rawText.trim();
  if (/^(note|info):/i.test(t))
    return { label: 'Note', boxStyle: S.calloutNote, labelStyle: S.calloutLabelNote, textStyle: S.calloutTextNote, text: t.replace(/^[^:]+:\s*/i, '') };
  if (/^(tip|key point|key takeaway):/i.test(t))
    return { label: 'Key Point', boxStyle: S.calloutTip, labelStyle: S.calloutLabelTip, textStyle: S.calloutTextTip, text: t.replace(/^[^:]+:\s*/i, '') };
  if (/^(warning|caution|important):/i.test(t))
    return { label: 'Important', boxStyle: S.calloutWarning, labelStyle: S.calloutLabelWarning, textStyle: S.calloutTextWarning, text: t.replace(/^[^:]+:\s*/i, '') };
  if (/^(did you know|fun fact|trivia):/i.test(t))
    return { label: 'Did You Know', boxStyle: S.calloutDyk, labelStyle: S.calloutLabelDyk, textStyle: S.calloutTextDyk, text: t.replace(/^[^:]+:\s*/i, '') };
  return { label: 'Note', boxStyle: S.calloutNote, labelStyle: S.calloutLabelNote, textStyle: S.calloutTextNote, text: t };
};

const Callout = ({ token }) => {
  const raw = tokensToString(token.tokens || []) || token.text || '';
  const { label, boxStyle, labelStyle, textStyle, text } = parseCallout(raw);
  return (
    <View style={boxStyle} wrap={false}>
      <Text style={{ ...S.calloutLabelText, color: labelStyle.color, marginBottom: 5 }}>{label}</Text>
      <View style={{ borderBottomWidth: 1, borderBottomColor: labelStyle.color, width: 40, marginBottom: 8 }} />
      <Text style={textStyle}>{text}</Text>
    </View>
  );
};

// ─── Syntax highlighting colors (print-friendly, not neon) ───────────────────
const SYNTAX_COLORS = {
  keyword:        '#0033b3',
  builtin:        '#0033b3',
  boolean:        '#0033b3',
  'class-name':   '#00627a',
  function:       '#00627a',
  string:         '#067d17',
  'template-string': '#067d17',
  'string-interpolation': '#067d17',
  number:         '#1750eb',
  comment:        '#8c8c8c',
  'doc-comment':  '#8c8c8c',
  operator:       '#5c5c5c',
  punctuation:    '#5c5c5c',
  annotation:     '#808000',
  decorator:      '#808000',
  regex:          '#067d17',
};

// Flatten Prism token tree into {text, color, isComment} leaf nodes
const flattenTokens = (tokens) => {
  const out = [];
  const walk = (token) => {
    if (typeof token === 'string') {
      out.push({ text: token, color: '#1c1c1c', isComment: false });
    } else {
      const color = SYNTAX_COLORS[token.type] || '#1c1c1c';
      const isComment = token.type === 'comment' || token.type === 'doc-comment';
      if (typeof token.content === 'string') {
        out.push({ text: token.content, color, isComment });
      } else if (Array.isArray(token.content)) {
        // nested tokens — flatten but inherit parent color if child has none
        token.content.forEach(child => {
          if (typeof child === 'string') {
            out.push({ text: child, color, isComment });
          } else {
            const childColor = SYNTAX_COLORS[child.type] || color;
            const childIsComment = isComment || child.type === 'comment';
            const childText = typeof child.content === 'string'
              ? child.content
              : (Array.isArray(child.content) ? child.content.map(x => typeof x === 'string' ? x : (x.content || '')).join('') : '');
            out.push({ text: childText, color: childColor, isComment: childIsComment });
          }
        });
      }
    }
  };
  tokens.forEach(walk);
  return out;
};

// Split flat token list by newline, preserving tokens per line
const splitByLines = (flat) => {
  const lines = [[]];
  flat.forEach(({ text, color, isComment }) => {
    const parts = text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, color, isComment });
    });
  });
  return lines;
};

// ─── SyntaxCode component ─────────────────────────────────────────────────────
const SyntaxCode = ({ code, lang }) => {
  let lines;
  try {
    const grammar = lang && Prism.languages[lang.toLowerCase()];
    if (grammar) {
      const tokens = Prism.tokenize(code, grammar);
      lines = splitByLines(flattenTokens(tokens));
    } else {
      lines = code.split('\n').map(l => [{ text: l, color: '#1c1c1c', isComment: false }]);
    }
  } catch {
    lines = code.split('\n').map(l => [{ text: l, color: '#1c1c1c', isComment: false }]);
  }

  // Preserve indentation: replace leading spaces/tabs with non-breaking spaces
  // so react-pdf doesn't strip them when rendering inline <Text> children
  const preserveLeadingSpace = (text) =>
    text.replace(/^[ \t]+/, (m) =>
      m.split('').map(c => c === '\t' ? '\u00A0\u00A0\u00A0\u00A0' : '\u00A0').join('')
    );

  return (
    <View style={S.codeWrap} wrap={false}>
      {lines.map((lineTokens, li) => (
        <Text key={li} style={S.codeText}>
          {lineTokens.length === 0
            ? '\u00A0'
            : lineTokens.map((tok, ti) => (
                <Text
                  key={ti}
                  style={{
                    color: tok.color,
                    fontFamily: tok.isComment ? 'Courier-Oblique' : 'Courier',
                  }}
                >
                  {ti === 0 ? preserveLeadingSpace(tok.text) : tok.text}
                </Text>
              ))
          }
        </Text>
      ))}
    </View>
  );
};

// ─── Token renderer ───────────────────────────────────────────────────────────
const MdToken = ({ token }) => {
  switch (token.type) {
    case 'heading': {
      const st = token.depth === 1 ? S.h1 : token.depth === 2 ? S.h2 : S.h3;
      return <Text style={st}>{tokensToString(token.tokens)}</Text>;
    }
    case 'paragraph':
      return <Text style={S.para}><Inline tokens={token.tokens} /></Text>;
    case 'code':
      return <SyntaxCode code={token.text} lang={token.lang} />;
    case 'list':
      return (
        <View style={S.listWrap}>
          {token.items.map((item, i) => (
            <View key={i} style={S.listItemRow} wrap={false}>
              <Text style={S.listBullet}>{token.ordered ? `${i + 1}.` : '\u2013'}</Text>
              <Text style={S.listText}>{tokensToString(item.tokens)}</Text>
            </View>
          ))}
        </View>
      );
    case 'blockquote':
      return <Callout token={token} />;
    case 'space':
      return null;
    default:
      return token.text ? <Text style={S.para}>{token.text}</Text> : null;
  }
};

// ─── Markdown body ────────────────────────────────────────────────────────────
const MdBody = ({ content }) => {
  if (!content)
    return <Text style={{ fontFamily: 'Times-Italic', fontSize: 11, color: '#aaaaaa' }}>Nothing recorded.</Text>;
  const tokens = marked.lexer(stripEmojis(content), { gfm: true, breaks: true });
  return <View>{tokens.map((tok, i) => <MdToken key={i} token={tok} />)}</View>;
};

// ─── Section block ────────────────────────────────────────────────────────────
const Section = ({ title, content }) => {
  if (!content) return null;
  return (
    <View style={{ marginBottom: 6 }}>
      <Text style={S.sectionHeader}>{title}</Text>
      <View style={S.sectionDivider} />
      <MdBody content={content} />
    </View>
  );
};

// ─── Document ─────────────────────────────────────────────────────────────────
export default function DSAEntryExportTemplate({ entry }) {
  if (!entry) return null;

  const cleanTitle = stripEmojis(entry.title || '');
  const metaParts = [entry.platform, entry.difficulty, entry.status, entry.resource_type]
    .filter(Boolean)
    .join('  \u2022  ');

  const hasMetaTable =
    entry.solved_at || entry.time_taken > 0 ||
    entry.time_complexity || entry.space_complexity || entry.rating > 0;

  return (
    <Document title={cleanTitle} author="Ignis">
      <Page size="A4" style={S.page} wrap>

        {/* Eyebrow label */}
        <Text style={S.eyebrow}>Ignis Preparation Notes</Text>

        {/* Title */}
        <Text style={S.title}>{cleanTitle}</Text>

        {/* Subtitle meta line */}
        {metaParts ? <Text style={S.metaLine}>{metaParts}</Text> : null}

        {/* Divider */}
        <View style={S.divider} />

        {/* Metadata table */}
        {hasMetaTable ? (
          <View style={S.metaBlock} wrap={false}>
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
                <Text style={S.metaVal}>{'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Categories */}
        {entry.category?.length > 0 ? (
          <View style={S.categoryRow}>
            {entry.category.map((cat) => (
              <Text key={cat} style={S.categoryTag}>{cat.toUpperCase()}</Text>
            ))}
          </View>
        ) : null}

        {/* Content sections */}
        <Section
          title={entry.type === 'DSA' ? 'Problem Description' : 'Requirements'}
          content={entry.problem_description}
        />
        <Section
          title={entry.type === 'DSA' ? 'Approach & Notes' : 'Notes'}
          content={entry.approach || entry.notes}
        />
        <Section title="Key Learnings" content={entry.key_learnings} />
        <Section title="Test Cases"    content={entry.test_cases} />

        {/* Footer */}
        <View style={S.footerRule} />
        <Text style={S.footerText}>
          {`Ignis Preparation Logs  \u2022  ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`}
        </Text>

      </Page>
    </Document>
  );
}
