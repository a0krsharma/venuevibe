import { signInWithGoogle } from '../firebase/config.js';

export class GoogleSignIn extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.setupEventListeners();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    width: 100%;
                    max-width: 300px;
                    margin: 20px auto;
                }
                #google-signin-button {
                    width: 100%;
                    height: 44px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: white;
                    border: 1px solid #d1d5db;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: all 0.3s;
                    padding: 0 16px;
                    box-sizing: border-box;
                }
                #google-signin-button:hover {
                    background: #f9fafb;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                }
                #google-signin-button img {
                    width: 20px;
                    height: 20px;
                    margin-right: 12px;
                }
                #google-signin-button span {
                    color: #3c4043;
                    font-family: 'Roboto', sans-serif;
                    font-size: 15px;
                    font-weight: 500;
                }
                #status {
                    margin-top: 10px;
                    padding: 10px;
                    border-radius: 4px;
                    font-size: 14px;
                    text-align: center;
                }
                .success {
                    background-color: #ecfdf5;
                    color: #059669;
                    border: 1px solid #a7f3d0;
                }
                .error {
                    background-color: #fef2f2;
                    color: #dc2626;
                    border: 1px solid #fecaca;
                }
            </style>
            <button id="google-signin-button">
                <img src="https://www.google.com/favicon.ico" alt="Google">
                <span>Sign in with Google</span>
            </button>
            <div id="status"></div>
        `;
    }

    setupEventListeners() {
        const button = this.shadowRoot.getElementById('google-signin-button');
        button.addEventListener('click', () => this.handleSignIn());
    }

    async handleSignIn() {
        const status = this.shadowRoot.getElementById('status');
        try {
            status.textContent = 'Signing in...';
            status.className = '';
            
            const result = await signInWithGoogle();
            const user = result.user;
            
            status.textContent = `Welcome, ${user.displayName || 'User'}!`;
            status.className = 'success';
            
            // Dispatch custom event with user data
            this.dispatchEvent(new CustomEvent('signin-success', {
                detail: { user },
                bubbles: true,
                composed: true
            }));

        } catch (error) {
            console.error('Error signing in with Google:', error);
            status.textContent = `Error: ${error.message}`;
            status.className = 'error';
            
            this.dispatchEvent(new CustomEvent('signin-error', {
                detail: { error },
                bubbles: true,
                composed: true
            }));
        }
    }
}

// Register the custom element
if (!customElements.get('google-signin-button')) {
    customElements.define('google-signin-button', GoogleSignIn);
}