import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Customer Login Redesign 1: LoginModal implements exact card dimensions, rounded corners and close button', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/modals/LoginModal.tsx');
  const content = fs.readFileSync(modalPath, 'utf-8');

  // Max width approximately 410px
  assert.ok(
    content.includes('max-w-[410px]'),
    'LoginModal card must have max-w-[410px]'
  );

  // Rounded corners approximately 26px
  assert.ok(
    content.includes('rounded-[26px]'),
    'LoginModal card must have rounded-[26px]'
  );

  // Circular close button (X) at top right
  assert.ok(
    content.includes('rounded-full bg-[#F0F2F5]'),
    'Close button must be circular with rounded-full'
  );
  assert.ok(
    content.includes('<X className="w-4 h-4 stroke-[2.2]" />'),
    'Close button must render X icon with clean stroke'
  );
  assert.ok(
    content.includes('top-5 right-5'),
    'Close button must be positioned at top-right'
  );
});

test('Customer Login Redesign 2: OyoPasal branding matches uploaded logo with 3D red pin and wordmark', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/modals/LoginModal.tsx');
  const content = fs.readFileSync(modalPath, 'utf-8');

  // 3D Red location pin with concentric white ring
  assert.ok(
    content.includes('loginPinRedGrad'),
    'Branding must define red pin gradient'
  );
  assert.ok(
    content.includes('stroke="#FFFFFF" strokeWidth="3.2"'),
    'Branding must render concentric white ring inside the red pin'
  );

  // OYO in red, PASAL in green
  assert.ok(
    content.includes('text-[#EA2825]">OYO</span>'),
    'Wordmark must display OYO in red'
  );
  assert.ok(
    content.includes('text-[#009640] ml-1.5">PASAL</span>'),
    'Wordmark must display PASAL in green'
  );

  // Tagline
  assert.ok(
    content.includes('CROWDBUYING / MARKETPLACE'),
    'Tagline must display CROWDBUYING / MARKETPLACE'
  );
});

test('Customer Login Redesign 3: Sign In and Create Account tabs with green active highlights', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/modals/LoginModal.tsx');
  const content = fs.readFileSync(modalPath, 'utf-8');

  // Tab container with rounded styling
  assert.ok(
    content.includes('bg-[#EEF1F4]'),
    'Tabs container must use #EEF1F4 light grey background'
  );

  // Active tab styling with green text
  assert.ok(
    content.includes("bg-white text-[#008B62] shadow-[0_2px_6px_rgba(0,0,0,0.05)]"),
    'Active tab must have white background, green #008B62 text, and subtle shadow'
  );

  // Icons
  assert.ok(
    content.includes('<LogIn className="w-4 h-4 stroke-[2.2]" />'),
    'Sign In tab must render LogIn icon'
  );
  assert.ok(
    content.includes('<UserPlus className="w-4 h-4 stroke-[2.2]" />'),
    'Create Account tab must render UserPlus icon'
  );
});

test('Customer Login Redesign 4: Form fields include phone/lock icons and working show/hide password toggle', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/modals/LoginModal.tsx');
  const content = fs.readFileSync(modalPath, 'utf-8');

  // Mobile number or Email label
  assert.ok(
    content.includes('Mobile Number or Email'),
    'Form must have label "Mobile Number or Email"'
  );

  // Phone icon in identifier input
  assert.ok(
    content.includes('<Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.6]" />'),
    'Identifier input must have phone icon on the left'
  );

  // Password label & Lock icon
  assert.ok(
    content.includes('Password'),
    'Form must have label "Password"'
  );
  assert.ok(
    content.includes('<Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.6]" />'),
    'Password input must have lock icon on the left'
  );

  // Eye / EyeOff toggle
  assert.ok(
    content.includes('setShowPassword((prev) => !prev)'),
    'Password input must toggle visibility on eye click'
  );
  assert.ok(
    content.includes('showPassword ? <EyeOff'),
    'Eye toggle must render EyeOff when password is visible'
  );

  // Input background and heights
  assert.ok(
    content.includes('h-12 pl-10 pr-4 rounded-xl bg-[#F4F6F8] border border-slate-200/80'),
    'Inputs must have h-12 height, rounded-xl corners, and #F4F6F8 background'
  );
});

test('Customer Login Redesign 5: Full-width button with #008B62 green background and login icon', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/modals/LoginModal.tsx');
  const content = fs.readFileSync(modalPath, 'utf-8');

  // Green button with #008B62
  assert.ok(
    content.includes('bg-[#008B62] hover:bg-[#007A55] active:bg-[#006C4B]'),
    'Button must use rich green #008B62 background'
  );

  // Button text
  assert.ok(
    content.includes('Login to My Account'),
    'Sign In button text must be "Login to My Account"'
  );

  // White login icon on the left
  assert.ok(
    content.includes('<LogIn className="w-4 h-4 stroke-[2.2] text-white" />'),
    'Sign In button must render white LogIn icon on the left'
  );
});

test('Customer Login Redesign 6: Seller Portal Footer with store icon and navigation link', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/modals/LoginModal.tsx');
  const content = fs.readFileSync(modalPath, 'utf-8');

  // Left text
  assert.ok(
    content.includes('Are you a store owner?'),
    'Footer must display "Are you a store owner?"'
  );

  // Right link with Store icon and #008B62 text
  assert.ok(
    content.includes('<Store className="w-4 h-4 text-[#008B62]" />'),
    'Footer must render Store icon in green'
  );
  assert.ok(
    content.includes('Open Seller Portal →'),
    'Footer must display "Open Seller Portal →"'
  );
  assert.ok(
    content.includes("navigate('/seller')"),
    'Footer button must navigate to seller portal (/seller)'
  );
});

test('Customer Login Redesign 7: Dedicated LoginPage route exists for direct /login navigation', () => {
  const loginPagePath = path.resolve(process.cwd(), 'src/pages/auth/LoginPage.tsx');
  assert.ok(fs.existsSync(loginPagePath), 'LoginPage.tsx must exist');

  const routesPath = path.resolve(process.cwd(), 'src/routes/AppRoutes.tsx');
  const routesContent = fs.readFileSync(routesPath, 'utf-8');
  assert.ok(routesContent.includes('path="/login" element={<LoginPage />}'), 'Must define /login route');
  assert.ok(routesContent.includes('path="/signin" element={<LoginPage />}'), 'Must define /signin route');
});
