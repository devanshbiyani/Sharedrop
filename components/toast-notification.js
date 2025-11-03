class ToastNotification extends HTMLElement {
    constructor() {
        super();
    }

    show(message, type = 'info') {
        const types = {
            info: 'bg-blue-500',
            success: 'bg-green-500',
            warning: 'bg-yellow-500',
            error: 'bg-red-500'
        };

        this.innerHTML = `
            <div class="fixed bottom-4 right-4 ${types[type]} text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
                <span>${message}</span>
            </div>
        `;

        setTimeout(() => {
            this.querySelector('div').classList.add('animate-fade-out');
            setTimeout(() => {
                this.innerHTML = '';
            }, 500);
        }, 3000);
    }
}

customElements.define('toast-notification', ToastNotification);