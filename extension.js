// 내장 Markdown Editor에는 화면을 확장하는 공식 통로가 없다. 대신 편집기가 editor.js 주소를 만들 때 쓰는
// vscode.Uri.joinPath(모든 확장이 공유하는 클래스)를 감싸, media/mod.js와 원본을 차례로 부르는 로더를 돌려준다.
// package.json의 codeBlockEditorProviders 항목은 이 확장 폴더를 편집기 웹뷰가 읽을 수 있게 하는 용도다.
const vscode = require('vscode');
const fs = require('fs');

const EDITOR_DIR = /\/markdown-language-features\/markdown-editor-out\/?$/;

function activate(context) {
	const original = vscode.Uri.joinPath;
	const loader = original.call(vscode.Uri, context.extensionUri, 'media', 'loader.js');

	function writeLoader(editorJs) {
		// 웹뷰 리소스는 모두 같은 출처이므로 경로만 적어도 원본을 가리킨다.
		const path = editorJs.path.split('/').map(encodeURIComponent).join('/');
		const code = `import './mod.js';\nimport ${JSON.stringify(path)};\n`;
		let current;
		try { current = fs.readFileSync(loader.fsPath, 'utf8'); } catch { /* 처음 실행 */ }
		if (current !== code) { fs.writeFileSync(loader.fsPath, code); }
	}

	function joinPath(base, ...segments) {
		const result = original.call(this, base, ...segments);
		try {
			if (segments.length === 1 && segments[0] === 'editor.js' && EDITOR_DIR.test(base.path)
				// 신뢰하지 않는 작업 영역에서는 웹뷰가 이 확장의 폴더를 읽을 수 없으므로 원본을 쓴다.
				&& vscode.workspace.isTrusted) {
				writeLoader(result);
				return loader;
			}
		} catch (error) {
			console.error('Markdown Editor Plus', error);
		}
		return result;
	}

	vscode.Uri.joinPath = joinPath;
	context.subscriptions.push({
		dispose() {
			if (vscode.Uri.joinPath === joinPath) { vscode.Uri.joinPath = original; }
		},
	});
}

module.exports = { activate };
