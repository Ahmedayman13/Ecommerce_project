// Draws the site header into <div id="navbar"></div> on every page.
// What it shows depends on who is logged in: guest, user or admin.
//
// Important: the role is read from the copy saved in the browser (localStorage).
// Anyone can edit that copy, so it only decides WHAT TO SHOW.
// Real protection is done by the guards (requireLogin / requireAdmin), which ask the server.

const renderNavbar = function () {
  const container = document.querySelector('#navbar');
  if (!container) return;

  const user = isLoggedIn() ? getUser() : null;
  const role = !user ? 'guest' : user.role === 'admin' ? 'admin' : 'user';

  // The links of each role. "action: logout" means a button, not a page link.
  const linksByRole = {
    guest: [
      { label: 'Home', href: '/index.html' },
      { label: 'Log in', href: '/pages/login.html' },
      { label: 'Create account', href: '/pages/register.html', style: 'primary' },
    ],
    user: [
      { label: 'Home', href: '/index.html' },
      { label: 'Sell a product', href: '/pages/add-product.html' },
      { label: 'My products', href: '/pages/my-products.html' },
      { label: 'My orders', href: '/pages/orders.html' },
      { label: 'Log out', action: 'logout', style: 'outline' },
    ],
    admin: [
      { label: 'Dashboard', href: '/pages/admin.html' },
      { label: 'Log out', action: 'logout', style: 'outline' },
    ],
  };
  const links = linksByRole[role];

  const focus =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
  const styles = {
    normal: 'text-on-surface hover:bg-surface-subtle',
    current: 'bg-primary-container text-on-primary-container',
    primary: 'bg-primary text-on-primary hover:bg-primary-hover',
    outline: 'text-on-surface border border-border-strong hover:bg-surface-subtle',
  };

  // "/" is the same page as "/index.html"
  const currentPath = window.location.pathname === '/' ? '/index.html' : window.location.pathname;

  // Builds one link (or the log out button). The mobile menu uses full-width links.
  const linkHtml = function (link, mobile) {
    const isCurrent = link.href === currentPath;
    const style = isCurrent && !link.style ? 'current' : link.style || 'normal';
    const centered = style === 'primary' || style === 'outline';

    const layout = mobile
      ? `flex items-center min-h-[48px] px-4 ${centered ? 'justify-center' : ''}`
      : `inline-flex items-center min-h-[48px] ${style === 'primary' ? 'px-5' : 'px-4'}`;
    const classes = `${layout} rounded font-label text-label-lg ${styles[style]} ${focus}`;

    if (link.action === 'logout') {
      return `<button type="button" data-logout class="${classes}">${link.label}</button>`;
    }
    return `<a href="${link.href}" ${isCurrent ? 'aria-current="page"' : ''} class="${classes}">${link.label}</a>`;
  };

  container.innerHTML = `
    <header class="relative bg-surface border-b border-border">
      <div class="max-w-[1200px] mx-auto px-4 md:px-6 min-h-[68px] md:min-h-[72px] flex items-center justify-between gap-4 md:gap-6">
        <a href="${role === 'admin' ? '/pages/admin.html' : '/index.html'}" class="inline-flex items-center gap-2.5 md:gap-3 rounded ${focus}">
          <span class="w-10 h-10 inline-flex items-center justify-center shrink-0" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 3.5L6.5 8.2V16.8C6.5 24.1 11.4 30.6 18 32.5C24.6 30.6 29.5 24.1 29.5 16.8V8.2L18 3.5Z" class="fill-primary"></path>
              <path d="M10.5 18.2H14.2L16.3 13.5L19.4 22.8L21.7 16.5L23.2 18.2H25.5" class="stroke-surface" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
          </span>
          <span class="font-headline text-headline-sm text-on-surface">MediCare</span>
        </a>

        <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-2">
          ${links.map((link) => linkHtml(link, false)).join('')}
        </nav>

        <details class="md:hidden">
          <summary class="list-none [&::-webkit-details-marker]:hidden flex items-center justify-center gap-1.5 min-h-[48px] px-3 rounded border border-border bg-surface text-on-surface font-label text-label-md cursor-pointer ${focus}">
            <span class="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
            <span>Menu</span>
          </summary>
          <nav aria-label="Mobile navigation" class="absolute left-0 right-0 top-full z-10 flex flex-col gap-2 px-4 py-3 bg-surface border-b border-border">
            ${links.map((link) => linkHtml(link, true)).join('')}
          </nav>
        </details>
      </div>
    </header>`;

  // Both the desktop and the mobile menu have a log out button
  container.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', logout);
  });
};

renderNavbar();
