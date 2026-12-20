import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('OyoPasal Assistant Header 1: Subtle dark emerald-to-slate gradient and clean 24px drawer', () => {
  const conciergeContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  // Gradient background
  assert.ok(
    conciergeContent.includes('bg-gradient-to-b from-emerald-950/80 to-slate-900 border-b border-slate-800'),
    'Header must use subtle dark emerald-to-slate gradient'
  );

  // 24px rounded corners
  assert.ok(
    conciergeContent.includes('rounded-[24px]'),
    'Drawer must have 24px rounded corners'
  );

  // Zero debug dashed borders
  assert.equal(
    conciergeContent.includes('border-dashed'),
    false,
    'Chat widget must not contain temporary dashed debug borders'
  );
});

test('OyoPasal Assistant Header 2: Green storefront badge, OyoPasal Assistant title, and Active status', () => {
  const conciergeContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  // Green storefront badge
  assert.ok(
    conciergeContent.includes('w-10 h-10 rounded-xl bg-emerald-950/90 border border-emerald-500/30 flex items-center justify-center text-emerald-400'),
    'Header must feature green storefront icon badge'
  );

  // OyoPasal Assistant title
  assert.ok(
    conciergeContent.includes('OyoPasal Assistant'),
    'Header must display OyoPasal Assistant title'
  );
  assert.ok(
    conciergeContent.includes('text-base font-semibold text-white'),
    'Title must use text-base font-semibold text-white'
  );

  // Green dot + Active status
  assert.ok(
    conciergeContent.includes('bg-emerald-400'),
    'Must feature green Active status indicator dot'
  );
  assert.ok(
    conciergeContent.includes('Active'),
    'Must render Active status text'
  );
});

test('AI Assistant Header Redesign 3: Strict negative constraints (no subtitles, OYO branding, Gemini labels, or Live Sellers text)', () => {
  const conciergeContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  // Extract the header block
  const headerStart = conciergeContent.indexOf('OyoPasal Assistant Header');
  const headerEnd = conciergeContent.indexOf('{!isMinimized && (', headerStart);
  assert.ok(headerStart > 0 && headerEnd > headerStart, 'Header block must exist');

  const headerBlock = conciergeContent.substring(headerStart, headerEnd);

  // No Gemini labels
  assert.equal(
    headerBlock.includes('Gemini 3.8'),
    false,
    'Header must not contain Gemini labels'
  );
  assert.equal(
    headerBlock.includes('Gemini 4'),
    false,
    'Header must not contain Gemini labels'
  );

  // No Live Sellers / live items text
  assert.equal(
    headerBlock.includes('Live Items'),
    false,
    'Header must not contain Live Sellers / live items text'
  );
  assert.equal(
    headerBlock.includes('Live Sellers'),
    false,
    'Header must not contain Live Sellers text'
  );
});

test('AI Assistant Header Redesign 4: Right-side controls (Refresh, Collapse, Close) and no Voice UI', () => {
  const conciergeContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  const headerStart = conciergeContent.indexOf('OyoPasal Assistant Header');
  const headerEnd = conciergeContent.indexOf('{!isMinimized && (', headerStart);
  const headerBlock = conciergeContent.substring(headerStart, headerEnd);

  // 1. Voice button and AudioLines are completely removed
  assert.equal(
    headerBlock.includes('AudioLines'),
    false,
    'Header must not include Voice waveform icon'
  );
  assert.equal(
    headerBlock.includes('liveVoice'),
    false,
    'Header must not reference liveVoice'
  );

  // 2. Refresh icon
  assert.ok(
    headerBlock.includes('RefreshCw'),
    'Must include outline refresh icon'
  );
  assert.ok(
    headerBlock.includes('handleClearHistory'),
    'Refresh button must call handleClearHistory'
  );

  // 3. Collapse downward chevron
  assert.ok(
    headerBlock.includes('ChevronDown'),
    'Must include downward chevron icon'
  );
  assert.ok(
    headerBlock.includes('setIsMinimized'),
    'Collapse button must toggle minimize state'
  );

  // 4. Close X icon
  assert.ok(
    headerBlock.includes('<X'),
    'Must include white X close icon'
  );
  assert.ok(
    headerBlock.includes('setIsOpen(false)'),
    'Close button must close the drawer'
  );
});
