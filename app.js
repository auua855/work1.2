// GoogleフォームのURLと各項目のentry IDを指定する場所
// ユーザー様に取得いただいたIDをここに埋め込みます
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeQ6MX4g98oRY77JvVyAnSUH9nnK9CPXm3tnHdWUXeqHhoG5g';
const ENTRY_ID_NAME = 'entry.2146929291'; // 「名前」のentry ID
const ENTRY_ID_STATUS = 'entry.2039162242'; // 「ステータス」のentry ID

document.addEventListener('DOMContentLoaded', () => {
    const btnIn = document.getElementById('btn-in');
    const btnOut = document.getElementById('btn-out');
    const statusMessage = document.getElementById('status-message');

    // UI elements for confirmation
    const actionButtons = document.getElementById('action-buttons');
    const confirmSection = document.getElementById('confirm-section');
    const confirmText = document.getElementById('confirm-text');
    const datetimeInput = document.getElementById('datetime-input');
    const btnConfirm = document.getElementById('btn-confirm');
    const btnCancel = document.getElementById('btn-cancel');
    const userTabs = document.getElementById('user-tabs');

    let pendingStatus = '';

    // 出勤ボタン
    btnIn.addEventListener('click', () => {
        showConfirmSection('出勤');
    });

    // 退勤ボタン
    btnOut.addEventListener('click', () => {
        showConfirmSection('退勤');
    });

    // キャンセルボタン
    btnCancel.addEventListener('click', () => {
        hideConfirmSection();
    });

    // 決定ボタン
    btnConfirm.addEventListener('click', () => {
        sendData(pendingStatus, datetimeInput.value);
    });

    function showConfirmSection(status) {
        pendingStatus = status;

        // 選択されているユーザー名を取得
        const selectedRadio = document.querySelector('input[name="user"]:checked');
        const userLabel = selectedRadio ? document.querySelector(`label[for="${selectedRadio.id}"]`).textContent : '未選択';

        // 確認メッセージを設定
        confirmText.textContent = `${userLabel}さんの「${status}」この時間でよろしいですか？`;

        // 現在の日時を取得してinputに設定 (ローカルタイムゾーン)
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        datetimeInput.value = now.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm

        // UIの切り替え
        actionButtons.classList.add('hidden');
        userTabs.classList.add('hidden'); // タブも隠す
        confirmSection.classList.remove('hidden');
        statusMessage.textContent = '';
    }

    function hideConfirmSection() {
        confirmSection.classList.add('hidden');
        actionButtons.classList.remove('hidden');
        userTabs.classList.remove('hidden');
    }

    async function sendData(status, datetimeString) {
        const selectedRadio = document.querySelector('input[name="user"]:checked');
        const userLabel = selectedRadio ? document.querySelector(`label[for="${selectedRadio.id}"]`).textContent : '未選択';

        // 表示用に日時をフォーマット (YYYY-MM-DDTHH:mm -> YYYY/MM/DD HH:mm)
        const formattedDate = datetimeString.replace('T', ' ').replace(/-/g, '/');
        // フォームには「出勤 (2026/03/05 15:30)」のように記録する
        const finalStatus = `${status} (${formattedDate})`;

        // UIフィードバック
        hideConfirmSection();
        statusMessage.textContent = `${userLabel}の${status}を記録中...`;
        statusMessage.style.color = '#fff';
        btnIn.disabled = true;
        btnOut.disabled = true;

        // 送信データ作成
        const formData = new URLSearchParams();
        formData.append(ENTRY_ID_NAME, userLabel); // 名前
        formData.append(ENTRY_ID_STATUS, finalStatus);  // ステータス＋日時

        try {
            await fetch(FORM_URL + '/formResponse', {
                method: 'POST',
                mode: 'no-cors',
                body: formData
            });

            statusMessage.textContent = `✅ ${userLabel}の${status}を記録しました！\n（打刻時間：${formattedDate}）`;
            setTimeout(() => {
                statusMessage.textContent = '';
                btnIn.disabled = false;
                btnOut.disabled = false;
            }, 4000);

        } catch (error) {
            console.error('Error:', error);
            statusMessage.textContent = '❌ エラーが発生しました。再試行してください。';
            btnIn.disabled = false;
            btnOut.disabled = false;
        }
    }
});
