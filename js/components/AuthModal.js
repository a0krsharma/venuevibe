class AuthModal extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.isOpen = false;
        this.mode = 'signin'; // 'signin' or 'signup'
    }

    static get observedAttributes() {
        return ['mode'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'mode') {
            this.mode = newValue;
            this.render();
        }
    }

    open(mode = 'signin') {
        this.mode = mode;
        this.isOpen = true;
        this.render();
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.isOpen = false;
        this.render();
        document.body.style.overflow = '';
    }

    handleSignIn() {
        this.close();
        googleSignIn();
    }

    handleSignUp() {
        this.close();
        googleSignUp();
    }

    render() {
        if (!this.isOpen) {
            this.shadowRoot.innerHTML = '';
            return;
        }

        this.shadowRoot.innerHTML = `
            ${this.styles}
            <div class="modal-backdrop">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">
                            ${this.mode === 'signup' ? 'Create Account' : 'Welcome Back'}
                        </h2>
                        <button class="close-button" aria-label="Close">&times;</button>
                    </div>

                    <div class="modal-body">
                        <div class="auth-options">
                            <!-- Google Sign-In -->
                            <button class="google-btn" id="googleSignIn">
                                <svg class="google-icon" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                </svg>
                                Continue with Google
                            </button>

                            <!-- Divider -->
                            <div class="divider">
                                <span>or</span>
                            </div>

                            <!-- Email/Password Form -->
                            <form class="auth-form" id="authForm">
                                ${this.mode === 'signup' ? `
                                    <div class="form-group">
                                        <label for="fullName">Full Name</label>
                                        <input type="text" id="fullName" name="fullName" required>
                                    </div>
                                ` : ''}

                                <div class="form-group">
                                    <label for="email">Email Address</label>
                                    <input type="email" id="email" name="email" required>
                                </div>

                                <div class="form-group">
                                    <label for="password">Password</label>
                                    <input type="password" id="password" name="password" required>
                                </div>

                                ${this.mode === 'signup' ? `
                                    <div class="form-group">
                                        <label for="confirmPassword">Confirm Password</label>
                                        <input type="password" id="confirmPassword" name="confirmPassword" required>
                                    </div>
                                ` : ''}

                                <button type="submit" class="submit-btn">
                                    ${this.mode === 'signup' ? 'Create Account' : 'Sign In'}
                                </button>
                            </form>

                            <!-- Mode Toggle -->
                            <div class="mode-toggle">
                                <p>
                                    ${this.mode === 'signup'
                                        ? 'Already have an account? '
                                        : "Don't have an account? "}
                                    <button type="button" class="toggle-btn" id="modeToggle">
                                        ${this.mode === 'signup' ? 'Sign In' : 'Sign Up'}
                                    </button>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Close button
        const closeBtn = this.shadowRoot.querySelector('.close-button');
        closeBtn.addEventListener('click', () => this.close());

        // Backdrop click
        const backdrop = this.shadowRoot.querySelector('.modal-backdrop');
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                this.close();
            }
        });

        // Google Sign-In
        const googleBtn = this.shadowRoot.querySelector('#googleSignIn');
        googleBtn.addEventListener('click', () => this.handleSignIn());

        // Mode toggle
        const modeToggle = this.shadowRoot.querySelector('#modeToggle');
        modeToggle.addEventListener('click', () => {
            this.mode = this.mode === 'signin' ? 'signup' : 'signin';
            this.render();
        });

        // Form submission (placeholder for email/password auth)
        const authForm = this.shadowRoot.querySelector('#authForm');
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // TODO: Implement email/password authentication
            showNotification('Email/Password authentication coming soon!', 'info');
        });

        // Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }

    get styles() {
        return `
            <style>
                :host {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 1000;
                }

                .modal-backdrop {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    backdrop-filter: blur(4px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 1rem;
                    animation: fadeIn 0.3s ease;
                }

                .modal-content {
                    background: white;
                    border-radius: 16px;
                    width: 100%;
                    max-width: 420px;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    animation: slideIn 0.3s ease;
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem 2rem 0;
                    border-bottom: 1px solid #e5e7eb;
                }

                .modal-title {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: #1f2937;
                    margin: 0;
                }

                .close-button {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    color: #6b7280;
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 0.5rem;
                    transition: all 0.2s;
                }

                .close-button:hover {
                    background: #f3f4f6;
                    color: #374151;
                }

                .modal-body {
                    padding: 2rem;
                }

                .auth-options {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .google-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.75rem;
                    padding: 0.875rem 1.5rem;
                    background: white;
                    border: 2px solid #e5e7eb;
                    border-radius: 12px;
                    font-size: 1rem;
                    font-weight: 500;
                    color: #374151;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .google-btn:hover {
                    border-color: #d1d5db;
                    background: #f9fafb;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                }

                .google-icon {
                    width: 20px;
                    height: 20px;
                }

                .divider {
                    position: relative;
                    text-align: center;
                }

                .divider::before {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 0;
                    right: 0;
                    height: 1px;
                    background: #e5e7eb;
                }

                .divider span {
                    background: white;
                    padding: 0 1rem;
                    color: #6b7280;
                    font-size: 0.875rem;
                    position: relative;
                }

                .auth-form {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                }

                .form-group label {
                    font-size: 0.875rem;
                    font-weight: 500;
                    color: #374151;
                    margin-bottom: 0.5rem;
                }

                .form-group input {
                    padding: 0.75rem;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 1rem;
                    transition: border-color 0.2s;
                }

                .form-group input:focus {
                    outline: none;
                    border-color: #C59A5A;
                    box-shadow: 0 0 0 3px rgba(197, 154, 90, 0.1);
                }

                .submit-btn {
                    background: linear-gradient(135deg, #C59A5A 0%, #D4AF37 100%);
                    color: white;
                    border: none;
                    padding: 0.875rem;
                    border-radius: 8px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                    margin-top: 0.5rem;
                }

                .submit-btn:hover {
                    background: linear-gradient(135deg, #B08B4A 0%, #C59A5A 100%);
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(197, 154, 90, 0.3);
                }

                .mode-toggle {
                    text-align: center;
                    padding-top: 1rem;
                    border-top: 1px solid #e5e7eb;
                }

                .mode-toggle p {
                    color: #6b7280;
                    font-size: 0.875rem;
                    margin: 0;
                }

                .toggle-btn {
                    background: none;
                    border: none;
                    color: #C59A5A;
                    font-weight: 500;
                    cursor: pointer;
                    text-decoration: underline;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: scale(0.95) translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }

                @media (max-width: 480px) {
                    .modal-content {
                        margin: 0;
                        border-radius: 0;
                        max-height: 100vh;
                    }

                    .modal-header {
                        padding: 1rem 1.5rem 0;
                    }

                    .modal-body {
                        padding: 1.5rem;
                    }
                }
            </style>
        `;
    }
}

customElements.define('auth-modal', AuthModal);
