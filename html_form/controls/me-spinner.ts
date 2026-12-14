import './me-spinner.css';

export class MESpinner extends HTMLElement {
	private checkTimer: number;

	constructor() {
		super();
		this.checkTimer = window.setInterval(() => {
			// maybe somebody hid the spinner without using the hide() method
			const computedStyle = getComputedStyle(this);
			if (computedStyle.display === 'none' || computedStyle.visibility === 'hidden') {
				this.hide();
			}
		}, 50);
	}

	connectedCallback() {
		this.innerHTML = `<div aria-busy="true"></div>`
	}

	hide() {
		this.style.display = 'none';
		if (this.checkTimer !== -1) {
			window.clearInterval(this.checkTimer);
			this.checkTimer = -1;
		}
	}

	show() {
		this.style.display = 'block';
	}
}

export function hideSpinner() {
	const spinner = document.querySelector('me-spinner');
	if (!spinner) {
		console.warn('MESpinner element not found when trying to hide spinner');
		return;
	}
	(spinner as MESpinner).hide();
}

export function showSpinner() {
	const spinner = document.querySelector('me-spinner');
	if (!spinner) {
		console.warn('MESpinner element not found when trying to show spinner');
		return;
	}
	(spinner as MESpinner).show();
}

customElements.define('me-spinner', MESpinner);
