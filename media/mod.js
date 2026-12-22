// 편집기 웹뷰 안에서 원본 editor.js보다 먼저 실행된다.
// 기능 추가: FEATURES에 항목을 넣고, 켜졌을 때의 CSS를 html.mdmod-<id> 아래에 쓴다.
const FEATURES = [
	{
		id: 'codeWrap',
		label: 'Wrap long lines in code blocks',
		default: true,
		css: `
html.mdmod-codeWrap .md-editor .md-code-block:not(.md-embedded-code-editor),
html.mdmod-codeWrap .md-editor .md-code-block:not(.md-embedded-code-editor) code {
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}`,
	},
];

const UI_CSS = `
.mdmod { position: fixed; right: 20px; bottom: 10px; z-index: 900; font: 12px var(--vscode-font-family); }
.mdmod-button { display: flex; padding: 4px; border: 0; border-radius: 4px; background: none; color: var(--vscode-editor-foreground); opacity: .3; cursor: pointer; }
.mdmod-button:hover, .mdmod-button:focus-visible, .mdmod-button[aria-expanded=true] { opacity: 1; background: var(--vscode-toolbar-hoverBackground); }
.mdmod-button:focus-visible { outline: 1px solid var(--vscode-focusBorder); }
.mdmod-menu { position: absolute; right: 0; bottom: 28px; padding: 6px; border: 1px solid var(--vscode-widget-border, var(--vscode-contrastBorder, transparent)); border-radius: 6px; background: var(--vscode-menu-background); color: var(--vscode-menu-foreground); box-shadow: 0 2px 8px var(--vscode-widget-shadow); }
.mdmod-menu[hidden] { display: none; }
.mdmod-menu label { display: flex; align-items: center; gap: 6px; padding: 4px 6px; white-space: nowrap; cursor: pointer; }
.mdmod-menu input { margin: 0; accent-color: var(--vscode-button-background); }
`;

const ICON = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg>';

const key = id => `mdmod.${id}`;
const isOn = feature => {
	const saved = localStorage.getItem(key(feature.id));
	return saved === null ? feature.default : saved === 'true';
};

function start() {
	const style = document.createElement('style');
	style.textContent = UI_CSS + FEATURES.map(feature => feature.css).join('\n');
	document.head.append(style);

	const root = document.createElement('div');
	root.className = 'mdmod';
	const menu = document.createElement('div');
	menu.className = 'mdmod-menu';
	menu.id = 'mdmod-menu';
	menu.hidden = true;
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'mdmod-button';
	button.title = 'Markdown Editor Plus menu';
	button.setAttribute('aria-label', button.title);
	button.setAttribute('aria-controls', menu.id);
	button.innerHTML = ICON;

	const boxes = FEATURES.map(feature => {
		const label = document.createElement('label');
		const box = document.createElement('input');
		box.type = 'checkbox';
		box.addEventListener('change', () => {
			localStorage.setItem(key(feature.id), String(box.checked));
			apply();
		});
		label.append(box, feature.label);
		menu.append(label);
		return box;
	});

	function apply() {
		FEATURES.forEach((feature, i) => {
			boxes[i].checked = isOn(feature);
			document.documentElement.classList.toggle(`mdmod-${feature.id}`, boxes[i].checked);
		});
		window.dispatchEvent(new Event('resize')); // 편집기가 커서 위치를 다시 재게 한다.
	}
	function setOpen(open) {
		menu.hidden = !open;
		button.setAttribute('aria-expanded', String(open));
	}

	button.addEventListener('click', () => setOpen(menu.hidden));
	root.addEventListener('keydown', event => {
		if (event.key === 'Escape' && !menu.hidden) {
			event.stopPropagation();
			setOpen(false);
			button.focus();
		}
	});
	document.addEventListener('pointerdown', event => {
		if (!root.contains(event.target)) { setOpen(false); }
	}, true);
	window.addEventListener('storage', apply); // 함께 열린 다른 편집기 탭에도 바로 반영한다.

	setOpen(false);
	apply();
	root.append(menu, button);
	document.body.append(root);
}

// 여기서 난 오류가 편집기 자체를 막지 않게 한다.
try { start(); } catch (error) { console.error('Markdown Editor Plus', error); }
