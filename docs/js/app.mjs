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

    this.pageElement = document.getElementById('page-' + id);
  }

  set active(active) {
    const pageElement = this.pageElement;
    if (!pageElement) {
      console.warn(`Page element with id "page-${this.id}" not found.`);
      return;
    }

    pageElement.classList.toggle('active', active);
  }
}

class Modal {
  constructor(element) {
    if (!element)
      throw new Error('Modal element is null');
    
    this.element = element;

    this.active = false;

    const closeButton = element.querySelector('.close-button');
    if (!closeButton)
      throw new Error('Could not find .close-button in modal element');

    closeButton.addEventListener('click', () => { this.active = false });
    this.closeButton = closeButton;

    const header = element.querySelector('.header');
    if (!header)
      throw new Error('Could not find .header in modal element');

    this.header = header;

    const contentContainer = element.querySelector('.content-container');
    if (!contentContainer)
      throw new Error('Could not find .content-container in modal element');

    this.contentContainer = contentContainer;
  }

  set headerText(text) {
    this.header.innerText = text;
  }

  set content(content) {
    this.contentContainer.innerHTML = content;
  }

  set active(active) {
    this.isActive = active;

    const element = this.element;
    if (active != element.open) {
      this.element[active === true ? 'showModal' : 'close']();
    }
  }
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
const toolButtons = document.querySelectorAll('.tool-button');
const projectButtons = document.querySelectorAll('.project-button');
const modalElement = document.getElementById('modal');

/*
  State
*/

let pages = new Map();
let activePageId;
let previousPageId;
let modal = new Modal(modalElement);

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

async function getFile(directory, file) {
  const response = await fetch(`./${directory}/${file}.md`);
  if (!response.ok) {
    return `Failed to get file. Got: ${response.status}`;
  }

  let text;
  try {
    // Wait for response text conversion and remove top heading (if present)
    text = (await response.text()).replace(/^#.*([\n]$)?/m, '');
  } catch (err) {
    text = `Failed to convert response to text. Got: ${err}`;
    console.error(err);
  }

  return text;
}

function initializeToolButtons() {
  toolButtons.forEach(button => {
    const target = button.getAttribute('data-target');
    if (!target) {
      console.warn(button, 'is missing data-target attribute');
      return;
    }

    let title;
    {
      const h3 = button.querySelector('h3');
      if (h3)
        title = h3.innerHTML;
      else
        title = target;
    }

    button.addEventListener('click', async () => {
      modal.headerText = title;
      modal.content = 'Loading...';
      modal.active = true;

      const tooltip = await getFile('tooltips', target);
      try {
        modal.content = marked.parse(tooltip);
      } catch (err) {
        console.error('Error while parsing tooltip with marked:', err);
        modal.content = 'Sorry, something went wrong while processing this tooltip\'s text and it will not display as intended.<br><br>' + tooltip;
      }
    });
  });
}

function initializeProjectButtons() {
  projectButtons.forEach(button => {
    const target = button.getAttribute('data-target');
    if (!target) {
      console.warn(button, 'is missing data-target attribute');
      return;
    }

    let title;
    {
      const h4 = button.querySelector('h4');
      if (h4)
        title = h4.innerHTML;
      else
        title = target;
    }

    button.addEventListener('click', async () => {
      modal.headerText = title;
      modal.content = 'Loading...';
      modal.active = true;

      const project = await getFile('projects', target);
      try {
        modal.content = marked.parse(project);
      } catch (err) {
        console.error('Error while parsing tooltip with marked:', err);
        modal.content = 'Sorry, something went wrong while processing this project\'s text and it will not display as intended.<br><br>' + project;
      }
    });
  });
}

/*
  Initialization
*/

addPage(ROOT_PAGE_ID, 'Home');
addPage('tooltips', 'Tooltips');
addPage('projects', 'Projects');
addPage('help', 'FAQ / Help');

initializePageButtons();
initializeToolButtons();
initializeProjectButtons();

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const pageId = urlParams.get('page');
  setActivePage(pageId && pages.has(pageId) ? pageId : ROOT_PAGE_ID);
});