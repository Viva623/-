const MODULE_NAME = 'quick_links';

const DEFAULT_SETTINGS = Object.freeze({
    link1_name: '바로가기 1',
    link1_url: '',
    link1_emoji: '👻',
    link2_name: '바로가기 2',
    link2_url: '',
    link2_emoji: '🔒',
});

function getSettings() {
    const context = SillyTavern.getContext();
    if (!context.extensionSettings[MODULE_NAME]) {
        context.extensionSettings[MODULE_NAME] = structuredClone(DEFAULT_SETTINGS);
    }
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
        if (!Object.hasOwn(context.extensionSettings[MODULE_NAME], key)) {
            context.extensionSettings[MODULE_NAME][key] = DEFAULT_SETTINGS[key];
        }
    }
    return context.extensionSettings[MODULE_NAME];
}

function openLink(url) {
    if (!url || !url.trim()) {
        toastr.warning('URL이 설정되지 않았어요! Extensions 설정에서 링크를 입력해주세요.');
        return;
    }
    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = 'https://' + finalUrl;
    }
    window.open(finalUrl, '_blank');
}

function addMenuButtons() {
    const extensionsMenu = document.getElementById('extensionsMenu');
    if (!extensionsMenu) return;

    // 이미 추가됐으면 스킵
    if (document.getElementById('quick-link-1')) return;

    const settings = getSettings();

    // 👻 버튼
    const container1 = document.createElement('div');
    container1.id = 'quick-link-1';
    container1.className = 'extension_container interactable';
    container1.tabIndex = 0;
    container1.innerHTML = `
        <div class="list-group-item flex-container flexGap5 interactable" tabindex="0" role="listitem">
            <div class="fa-fw extensionsMenuExtensionButton" style="font-style:normal;">${settings.link1_emoji}</div>
            <span>${settings.link1_name}</span>
        </div>`;
    container1.addEventListener('click', () => {
        const s = getSettings();
        // 메뉴 닫기
        const popup = extensionsMenu.closest('.popup');
        if (popup) {
            const closeBtn = popup.querySelector('.popup-button-close') || popup.querySelector('.menu_button');
            if (closeBtn) closeBtn.click();
        }
        setTimeout(() => openLink(s.link1_url), 100);
    });

    // 🔒 버튼
    const container2 = document.createElement('div');
    container2.id = 'quick-link-2';
    container2.className = 'extension_container interactable';
    container2.tabIndex = 0;
    container2.innerHTML = `
        <div class="list-group-item flex-container flexGap5 interactable" tabindex="0" role="listitem">
            <div class="fa-fw extensionsMenuExtensionButton" style="font-style:normal;">${settings.link2_emoji}</div>
            <span>${settings.link2_name}</span>
        </div>`;
    container2.addEventListener('click', () => {
        const s = getSettings();
        const popup = extensionsMenu.closest('.popup');
        if (popup) {
            const closeBtn = popup.querySelector('.popup-button-close') || popup.querySelector('.menu_button');
            if (closeBtn) closeBtn.click();
        }
        setTimeout(() => openLink(s.link2_url), 100);
    });

    extensionsMenu.appendChild(container1);
    extensionsMenu.appendChild(container2);
    console.log('[Quick Links] Menu buttons added');
}

function loadSettingsUI() {
    const settings = getSettings();

    const html = `
    <div id="quick-links-settings">
        <div class="inline-drawer">
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>🔗 Quick Links</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content">
                <h4 style="margin:8px 0 4px;">바로가기 1</h4>
                <div class="cb-setting-row">
                    <label for="ql_link1_emoji">이모지</label>
                    <input id="ql_link1_emoji" type="text" class="text_pole" value="${settings.link1_emoji}" maxlength="4" style="width:60px;" />
                </div>
                <div class="cb-setting-row">
                    <label for="ql_link1_name">이름</label>
                    <input id="ql_link1_name" type="text" class="text_pole" value="${settings.link1_name}" />
                </div>
                <div class="cb-setting-row">
                    <label for="ql_link1_url">URL</label>
                    <input id="ql_link1_url" type="text" class="text_pole" value="${settings.link1_url}" placeholder="https://example.com" />
                </div>

                <hr style="margin:12px 0;border-color:#333;" />

                <h4 style="margin:8px 0 4px;">바로가기 2</h4>
                <div class="cb-setting-row">
                    <label for="ql_link2_emoji">이모지</label>
                    <input id="ql_link2_emoji" type="text" class="text_pole" value="${settings.link2_emoji}" maxlength="4" style="width:60px;" />
                </div>
                <div class="cb-setting-row">
                    <label for="ql_link2_name">이름</label>
                    <input id="ql_link2_name" type="text" class="text_pole" value="${settings.link2_name}" />
                </div>
                <div class="cb-setting-row">
                    <label for="ql_link2_url">URL</label>
                    <input id="ql_link2_url" type="text" class="text_pole" value="${settings.link2_url}" placeholder="https://example.com" />
                </div>
            </div>
        </div>
    </div>`;

    $('#extensions_settings2').append(html);

    const save = SillyTavern.getContext().saveSettingsDebounced;

    function bind(id, key) {
        $(`#${id}`).on('input', function () {
            settings[key] = String($(this).val());
            save();
            // 메뉴 버튼 텍스트 업데이트
            refreshMenuButtons();
        });
    }

    bind('ql_link1_emoji', 'link1_emoji');
    bind('ql_link1_name', 'link1_name');
    bind('ql_link1_url', 'link1_url');
    bind('ql_link2_emoji', 'link2_emoji');
    bind('ql_link2_name', 'link2_name');
    bind('ql_link2_url', 'link2_url');
}

function refreshMenuButtons() {
    // 기존 버튼 제거 후 다시 추가
    document.getElementById('quick-link-1')?.remove();
    document.getElementById('quick-link-2')?.remove();
    addMenuButtons();
}

// ===== Init =====
(function init() {
    loadSettingsUI();
    addMenuButtons();

    // 메뉴가 늦게 로드될 수 있으니 재시도
    if (!document.getElementById('quick-link-1')) {
        setTimeout(addMenuButtons, 2000);
    }

    console.log('[Quick Links] Extension loaded!');
})();
