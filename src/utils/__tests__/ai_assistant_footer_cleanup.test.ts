import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('AI Assistant Footer Cleanup 1: Bottom metadata caption bar is completely removed', () => {
  const conciergeContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  // Assert poweredBy and valleyGrounded captions are removed
  assert.equal(
    conciergeContent.includes("t('chat.poweredBy')"),
    false,
    "Must not render t('chat.poweredBy') in footer"
  );
  assert.equal(
    conciergeContent.includes("t('chat.valleyGrounded')"),
    false,
    "Must not render t('chat.valleyGrounded') in footer"
  );
  assert.equal(
    conciergeContent.includes('chat.poweredBy'),
    false,
    'Must not reference chat.poweredBy'
  );
  assert.equal(
    conciergeContent.includes('chat.valleyGrounded'),
    false,
    'Must not reference chat.valleyGrounded'
  );

});

test('AI Assistant Footer Cleanup 2: Input box and chat action controls remain intact at bottom', () => {
  const conciergeContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  // Message input
  assert.ok(
    conciergeContent.includes('value={input}'),
    'Must preserve input value state'
  );
  assert.ok(
    conciergeContent.includes("placeholder={t('chat.placeholder')}"),
    'Must preserve input placeholder'
  );

  // Voice controls must be removed completely from AI chatbot
  assert.equal(
    conciergeContent.includes('liveVoice'),
    false,
    'Must not include liveVoice controls in AI Assistant'
  );
  assert.ok(
    conciergeContent.includes('renderFormattedMessage('),
    'Must render formatted Markdown inside chat bubbles'
  );

  // Quick-action pills must replace the old 2x2 grid & banner
  assert.ok(
    conciergeContent.includes('Nearby deals') &&
      conciergeContent.includes('Track my order') &&
      conciergeContent.includes('Browse stores'),
    'Must render the 3 sleek quick-action pills'
  );
  assert.equal(
    conciergeContent.includes('Direct AI Shopping'),
    false,
    'Must not render Direct AI Shopping header'
  );

  // Send button with vibrant emerald styling
  assert.ok(
    conciergeContent.includes('bg-emerald-500 hover:bg-emerald-400'),
    'Must use vibrant emerald send button'
  );
  assert.ok(
    conciergeContent.includes('<Send className="w-4 h-4" />'),
    'Must preserve Send icon button'
  );
  assert.ok(
    conciergeContent.includes('handleSendMessage();'),
    'Must preserve handleSendMessage submit trigger'
  );
});
