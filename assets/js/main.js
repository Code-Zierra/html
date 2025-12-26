// ====================================
// MAIN APPLICATION LOGIC
// ====================================

// Mobile Menu Toggle (toggle class instead of inline styles)
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.querySelector('.nav-menu');

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        if (navMenu) navMenu.classList.toggle('open');
        menuToggle.classList.toggle('open');
    });
}

// Active Navigation Link
function setActiveNavLink() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname;

    navLinks.forEach(link => {
        try {
            const linkUrl = new URL(link.href, window.location.origin);
            if (linkUrl.pathname === currentPath || (linkUrl.hash && linkUrl.hash === window.location.hash)) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        } catch (e) {
            // fallback: compare href string
            if (link.getAttribute('href') === window.location.hash || link.getAttribute('href') === '') {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', setActiveNavLink);

// ====================================
// CODE EDITOR FUNCTIONALITY
// ====================================

class CodeEditor {
    constructor(editorSelector, previewSelector) {
        this.editor = document.querySelector(editorSelector);
        this.preview = document.querySelector(previewSelector);
        this.iframe = null;
        this.iframeDocument = null;
        
        if (this.editor) {
            this.init();
        }
    }

    init() {
        // Create iframe for preview with proper sandbox attributes
        if (this.preview && !this.preview.querySelector('iframe')) {
            this.iframe = document.createElement('iframe');
            this.iframe.className = 'preview-frame';
            // Add sandbox restrictions for security
            this.iframe.setAttribute('sandbox', 'allow-scripts');
            this.iframe.setAttribute('title', 'HTML Preview');
            this.iframe.setAttribute('aria-label', 'Live preview of HTML code');
            this.preview.appendChild(this.iframe);
            this.iframeDocument = this.iframe.contentDocument || this.iframe.contentWindow.document;
        }

        // Event listeners
        if (this.editor) {
            this.editor.addEventListener('input', () => this.updatePreview());
            this.editor.addEventListener('keydown', (e) => this.handleTab(e));
        }

        // Try it buttons
        this.initTryItButtons();
    }

    updatePreview() {
        if (!this.iframeDocument || !this.iframe) return;

        const code = this.editor.value;
        
        try {
            this.iframeDocument.open();
            // Write code safely
            this.iframeDocument.write(code);
            this.iframeDocument.close();
        } catch (error) {
            console.error('Preview error:', error);
            // Show error in preview
            try {
                this.iframeDocument.open();
                this.iframeDocument.write('<h2 style="color:red;">Preview Error</h2><p>' + this.escapeHtml(error.message) + '</p>');
                this.iframeDocument.close();
            } catch (e) {
                console.error('Could not display error:', e);
            }
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    handleTab(e) {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = this.editor.selectionStart;
            const end = this.editor.selectionEnd;
            this.editor.value = this.editor.value.substring(0, start) + '\t' + this.editor.value.substring(end);
            this.editor.selectionStart = this.editor.selectionEnd = start + 1;
            this.updatePreview();
        }
    }

    initTryItButtons() {
        const buttons = document.querySelectorAll('.try-it-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const codeBlock = e.target.previousElementSibling;
                if (codeBlock && codeBlock.tagName === 'PRE') {
                    const code = codeBlock.querySelector('code')?.textContent || codeBlock.textContent;
                    this.insertCodeInEditor(code);
                    this.scrollToEditor();
                }
            });
        });
    }

    insertCodeInEditor(code) {
        if (this.editor) {
            this.editor.value = code;
            this.updatePreview();
        }
    }

    scrollToEditor() {
        const editor = document.querySelector('.code-editor-wrapper');
        if (editor) {
            editor.scrollIntoView({ behavior: 'smooth' });
        }
    }

    clear() {
        if (this.editor) {
            this.editor.value = '';
            this.updatePreview();
        }
    }

    download() {
        const code = this.editor.value;
        const blob = new Blob([code], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'index.html';
        a.click();
        URL.revokeObjectURL(url);
    }

    formatCode() {
        if (!this.editor) return;
        let code = this.editor.value;
        
        // Basic formatting
        code = code.replace(/</g, '\n<');
        code = code.split('\n').map(line => {
            const trimmed = line.trim();
            if (!trimmed) return '';
            const indent = (line.match(/^[\s]*/) || [''])[0].length / 2;
            return '  '.repeat(indent) + trimmed;
        }).join('\n');

        this.editor.value = code.trim();
        this.updatePreview();
    }
}

// Initialize code editor on page load
document.addEventListener('DOMContentLoaded', () => {
    new CodeEditor('.editor-textarea', '.preview-content');
});

// ====================================
// TUTORIAL PAGE FUNCTIONALITY
// ====================================

class TutorialPage {
    constructor() {
        this.sidebarLinks = document.querySelectorAll('.sidebar nav a');
        this.lessons = document.querySelectorAll('.lesson');
        this.init();
    }

    init() {
        if (this.sidebarLinks.length === 0) return;

        this.sidebarLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('data-lesson');
                this.showLesson(target);
                link.classList.add('active');
                
                // Remove active from other links
                this.sidebarLinks.forEach(l => {
                    if (l !== link) l.classList.remove('active');
                });

                // Smooth scroll
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });

        // Show first lesson by default
        if (this.sidebarLinks.length > 0) {
            this.sidebarLinks[0].classList.add('active');
            const firstLesson = this.sidebarLinks[0].getAttribute('data-lesson');
            if (firstLesson) this.showLesson(firstLesson);
        }
    }

    showLesson(lessonId) {
        this.lessons.forEach(lesson => {
            if (lesson.id === lessonId) {
                lesson.classList.add('active');
            } else {
                lesson.classList.remove('active');
            }
        });
    }
}

// Initialize tutorial pages
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.sidebar')) {
        new TutorialPage();
    }
});

// ====================================
// EXERCISE CHECKER
// ====================================

class ExerciseChecker {
    constructor() {
        this.exercises = document.querySelectorAll('[data-exercise]');
        this.init();
    }

    init() {
        this.exercises.forEach(exercise => {
            const submitBtn = exercise.querySelector('.submit-btn');
            const solution = exercise.getAttribute('data-solution');
            
            if (submitBtn) {
                submitBtn.addEventListener('click', () => {
                    this.checkExercise(exercise, solution);
                });
            }
        });
    }

    checkExercise(exercise, solution) {
        const input = exercise.querySelector('textarea') || exercise.querySelector('input');
        const userAnswer = input.value.trim().toLowerCase();
        const correctAnswer = solution.trim().toLowerCase();
        const feedback = exercise.querySelector('.feedback') || this.createFeedbackElement();

        if (userAnswer === correctAnswer) {
            feedback.textContent = '✓ Correct! Well done!';
            feedback.className = 'feedback success';
            exercise.appendChild(feedback);
        } else {
            feedback.textContent = '✗ Not quite right. Try again!';
            feedback.className = 'feedback error';
            exercise.appendChild(feedback);
        }
    }

    createFeedbackElement() {
        const div = document.createElement('div');
        div.className = 'feedback';
        return div;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('[data-exercise]')) {
        new ExerciseChecker();
    }
});

// ====================================
// SYNTAX HIGHLIGHTING
// ====================================

function escapeHtml(str) {
    return str.replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function highlightCode(element) {
    const code = element.textContent || '';
    // Escape raw HTML to avoid XSS and preserve code
    let escaped = escapeHtml(code);

    // Basic highlighting: tags, attributes, strings, comments
    // Comments (support both encoded and raw)
    escaped = escaped.replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;!--[\s\S]*?--&gt;)/g, match => `<span class="code-comment">${match}</span>`);

    // Tags and tag names
    escaped = escaped.replace(/(&lt;\/?)([a-zA-Z0-9-]+)([^&]*?)(&gt;)/g, (m, open, tagName, attrs, close) => {
        // highlight attributes inside attrs
        const attrsHighlighted = attrs.replace(/([\w-:]+)(=)("[^"]*"|'[^']*'|[^\s>]*)/g, '<span class="code-attribute">$1</span>$2<span class="code-string">$3</span>');
        return `<span class="code-tag">${open}${tagName}</span>${attrsHighlighted}${close}`;
    });

    // Strings (remaining)
    escaped = escaped.replace(/("[^"]*"|'[^']*')/g, '<span class="code-string">$1</span>');

    element.innerHTML = escaped;
}

// Auto-highlight code blocks
document.addEventListener('DOMContentLoaded', () => {
    const codeBlocks = document.querySelectorAll('pre code');
    codeBlocks.forEach(block => {
        highlightCode(block);
    });
});

// ====================================
// SMOOTH SCROLL FOR ANCHORS
// ====================================

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                document.querySelector(href).scrollIntoView({
                    behavior: 'smooth'
                });
                // update active links
                setActiveNavLink();
            }
        });
    });
});

// ====================================
// DARK MODE TOGGLE (Optional)
// ====================================

function initDarkMode() {
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (!darkModeBtn) return;

    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeBtn.textContent = '☀️';
    }

    darkModeBtn.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isDark);
        darkModeBtn.textContent = isDark ? '☀️' : '🌙';
    });
}

document.addEventListener('DOMContentLoaded', initDarkMode);

// ====================================
// COPY CODE TO CLIPBOARD
// ====================================

function initCopyButtons() {
    const preBlocks = document.querySelectorAll('pre');
    
    preBlocks.forEach(pre => {
        if (pre.querySelector('code')) {
            const copyBtn = document.createElement('button');
            copyBtn.className = 'copy-btn';
            copyBtn.textContent = 'Copy';
            copyBtn.style.cssText = `
                position: absolute;
                top: 0.5rem;
                right: 0.5rem;
                padding: 0.5rem 1rem;
                background: var(--primary-color);
                color: white;
                border: none;
                border-radius: 0.375rem;
                cursor: pointer;
                font-size: 0.75rem;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;

            pre.style.position = 'relative';
            pre.appendChild(copyBtn);

            pre.addEventListener('mouseenter', () => copyBtn.style.opacity = '1');
            pre.addEventListener('mouseleave', () => copyBtn.style.opacity = '0');

            copyBtn.addEventListener('click', () => {
                const code = pre.querySelector('code').textContent;
                navigator.clipboard.writeText(code).then(() => {
                    const originalText = copyBtn.textContent;
                    copyBtn.textContent = 'Copied!';
                    setTimeout(() => copyBtn.textContent = originalText, 2000);
                });
            });
        }
    });
}

document.addEventListener('DOMContentLoaded', initCopyButtons);

// ====================================
// PROGRESS TRACKING
// ====================================

class ProgressTracker {
    constructor() {
        this.storageKey = 'html-mastery-progress';
        this.init();
    }

    init() {
        const progressBars = document.querySelectorAll('[data-progress-id]');
        progressBars.forEach(bar => {
            const id = bar.getAttribute('data-progress-id');
            const completed = this.isCompleted(id);
            if (completed) {
                bar.classList.add('completed');
            }
            
            bar.addEventListener('click', () => {
                this.toggleCompletion(id);
                bar.classList.toggle('completed');
            });
        });
    }

    isCompleted(id) {
        const progress = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        return progress[id] === true;
    }

    toggleCompletion(id) {
        const progress = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        progress[id] = !progress[id];
        localStorage.setItem(this.storageKey, JSON.stringify(progress));
    }

    getProgress() {
        return JSON.parse(localStorage.getItem(this.storageKey) || '{}');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ProgressTracker();
});

// ====================================
// UTILITY FUNCTIONS
// ====================================

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Get query parameter
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Set theme based on time of day
function initAutoTheme() {
    const hour = new Date().getHours();
    if (hour < 6 || hour > 18) {
        // Optionally enable dark mode at night
    }
}

document.addEventListener('DOMContentLoaded', initAutoTheme);

console.log('HTML Mastery Tutorial Platform loaded successfully!');
