/**
 * This is the main JavaScript file for the website, containing logic for:
 * - Page management
 */

/*
  Classes
*/

class Page {
  constructor(id, name) {
    this.id = id;
    this.name = name;

    this.pageElement = document.getElementById('page-' + this.id);
  }

  // Unused
  // get id() {
  //   return this.id;
  // }

  set active(active) {
    const pageElement = this.pageElement;
    if (!pageElement) {
      console.warn(`Page element with id "page-${this.id}" not found.`);
      return;
    }

    pageElement.classList.toggle('active', active);
  }

  // Unused
  // get pageElement() {
  //   return this.pageElement;
  // }
}

/*
  Constants
*/

const ROOT_PAGE_ID = 'home';
const WEBSITE_NAME = 'CAD Course Website'; // TODO: Replace with actual website name

/*
  DOM Elements
*/

const pageButtons = document.querySelectorAll('.page-button');
const pageReturnButton = document.getElementById('page-return-button');

/*
  State
*/

let pages = new Map();
let activePageId;
let previousPageId;

/*
  Functions
*/

function addPage(id, name, active=false) {
  const page = new Page(id, name, active);
  pages.set(id, page);
}

function setActivePage(id) {
  if (!pages.has(id)) {
    console.warn(`Page with id "${id}" does not exist.`);
    return;
  }

  if (activePageId === id) {
    console.warn(`Page with id "${id}" is already active.`);
    return;
  }

  for (const [pageId, page] of pages) {
    page.active = pageId === id;
  }

  // Update state
  previousPageId = activePageId || ROOT_PAGE_ID; // If no previous page, default to root
  activePageId = id;

  // Update page query parameter
  const url = new URL(window.location);
  if (activePageId === ROOT_PAGE_ID) {
    url.searchParams.delete('page');
  } else {
    url.searchParams.set('page', id);
  }
  window.history.pushState({}, '', url);

  // Update document title
  document.title = `${pages.get(id).name} - ${WEBSITE_NAME}`;

  if (pageReturnButton) {
    pageReturnButton.disabled = (activePageId === ROOT_PAGE_ID);
  }
}

function returnToPreviousPage() {
  if (!previousPageId) {
    console.warn('No previous page to return to.');
    return;
  }

  if (activePageId === ROOT_PAGE_ID) {
    console.warn('Already on the root page. Cannot return to previous page.');
    return;
  }

  setActivePage(previousPageId);
}

function initializePageButtons() {
  pageButtons.forEach(button => {
    const targetId = button.dataset.target;
    if (!targetId) {
      console.warn('Page button missing data-target attribute:', button);
      return;
    }

    button.addEventListener('click', () => {
      setActivePage(targetId);
    });
  });

  if (pageReturnButton) {
    pageReturnButton.addEventListener('click', () => {
      returnToPreviousPage();
    });
  } else {
    console.warn('Page return button not found.');
  }
}

/*
  Initialization
*/

addPage(ROOT_PAGE_ID, 'Home');
addPage('tooltips', 'Tooltips');
addPage('projects', 'Projects');
addPage('help', 'FAQ / Help');

initializePageButtons();

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const pageId = urlParams.get('page');
  setActivePage(pageId && pages.has(pageId) ? pageId : ROOT_PAGE_ID);
});