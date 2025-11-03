class FileItem extends HTMLElement {
    constructor() {
        super();
    }

    connectedCallback() {
        const name = this.getAttribute('name') || 'Unknown File';
        const size = this.getAttribute('size') || '0';
        const type = this.getAttribute('type') || '';

        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    margin-bottom: 0.5rem;
                    background-color: #f9fafb;
                    border-radius: 0.5rem;
                    padding: 0.75rem;
                    transition: all 0.2s ease;
                }
                
                :host(:hover) {
                    background-color: #f3f4f6;
                }
                
                .container {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                
                .file-info {
                    display: flex;
                    align-items: center;
                    flex-grow: 1;
                    min-width: 0;
                }
                
                .file-icon {
                    margin-right: 0.5rem;
                    color: #6b7280;
                }
                
                .file-name {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    max-width: 200px;
                }
                
                .file-size {
                    color: #6b7280;
                    font-size: 0.875rem;
                    margin-left: 1rem;
                }
                
                .download-btn {
                    color: #3b82f6;
                    margin-left: 0.5rem;
                    cursor: pointer;
                }
                
                .download-btn:hover {
                    color: #2563eb;
                }
            </style>
            <div class="container">
                <div class="file-info">
                    <i data-feather="file" class="file-icon"></i>
                    <span class="file-name">${name}</span>
                </div>
                <span class="file-size">${this.formatSize(size)}</span>
                <div class="download-btn">
                    <i data-feather="download"></i>
                </div>
            </div>
        `;

        // Initialize feather icons
        const featherScript = document.createElement('script');
        featherScript.src = 'https://unpkg.com/feather-icons';
        this.shadowRoot.appendChild(featherScript);
        
        featherScript.onload = () => {
            feather.replace();
            
            // Add download handler
            this.shadowRoot.querySelector('.download-btn').addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('download', {
                    detail: {
                        name,
                        size,
                        type
                    }
                }));
            });
        };
    }

    formatSize(bytes) {
        bytes = parseInt(bytes);
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

customElements.define('file-item', FileItem);