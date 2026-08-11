/* ==========================================================================
   AGAIA MANUAL - INTERACTIVE APP LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation State
    let currentStep = 0;
    const totalSteps = 10; // 0 to 10

    // DOM Elements - Reading Guide
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.step-section');
    const btnPrev = document.querySelector('.btn-prev');
    const btnNext = document.querySelector('.btn-next');
    const progressCurrent = document.getElementById('progress-current');
    const progressTotal = document.getElementById('progress-total');
    const breadcrumbCurrent = document.getElementById('breadcrumb-current');
    const breadcrumbParent = document.getElementById('breadcrumb-parent');
    const flowCards = document.querySelectorAll('.flow-card');

    // DOM Elements - Simulator Screens
    const simScreens = document.querySelectorAll('.sim-screen');
    const addressBarUrl = document.getElementById('address-bar-url');

    // DOM Elements - Simulator Interactive Controls
    // Login Screen
    const loginSubmitBtn = document.getElementById('login-submit-btn');
    const loginUsernameInput = document.getElementById('login-username');
    const loginPasswordInput = document.getElementById('login-password');

    // MFA Screen
    const mfaSubmitBtn = document.getElementById('mfa-submit-btn');
    const mfaCodeInput = document.getElementById('mfa-code');
    const mfaRestartLink = document.getElementById('sim-mfa-restart');

    // Dashboard
    const dashCardGestao = document.getElementById('dash-card-gestao');

    // Modules
    const moduleCardExecChat = document.getElementById('module-card-execchat');

    // ExecChatForm
    const radioIntegracao = document.getElementById('radio-integracao');
    const proadNumberInput = document.getElementById('proad-number');

    // Document Selection Table
    const chkDocParecer = document.getElementById('chk-doc-parecer');
    const chkDocDespacho = document.getElementById('chk-doc-despacho');
    const docCheckboxes = document.querySelectorAll('.docs-table input[type="checkbox"]');

    // Execution Settings
    const btnTriggerExecutar = document.getElementById('btn-trigger-executar');
    const progressFill = document.getElementById('sim-progress-fill');

    // Result Screen
    const btnSimCopiar = document.getElementById('btn-sim-copiar');
    const oficioTextContent = document.getElementById('oficio-text-content');

    // Zimbra Client
    const btnZimbraPasteShortcut = document.getElementById('btn-zimbra-paste-shortcut');
    const zimbraEmailBody = document.getElementById('zimbra-email-body');
    const btnZimbraEnviar = document.getElementById('btn-zimbra-enviar');

    // ChatAgaia / Limpar Screen
    const btnSimLimpar = document.getElementById('btn-sim-limpar');
    const btnSendChatMsg = document.getElementById('btn-send-chat-msg');
    const chatUserInputText = document.getElementById('chat-user-input-text');
    const chatHistoryList = document.getElementById('chat-history-list');

    // State Variables for Simulation
    let clipboardText = '';

    // ==========================================================================
    // 2. Navigation Functions
    // ==========================================================================

    function updateNavigation(stepIndex) {
        // Enforce boundaries
        if (stepIndex < 0) stepIndex = 0;
        if (stepIndex > totalSteps) stepIndex = totalSteps;

        currentStep = stepIndex;

        // Update Reading Guide Sections
        sections.forEach(sec => sec.classList.remove('active'));
        const activeSection = document.getElementById(`section-${currentStep}`);
        if (activeSection) {
            activeSection.classList.add('active');
            activeSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        // Update Sidebar List Selection
        navItems.forEach(item => {
            item.classList.remove('active');
            if (parseInt(item.getAttribute('data-step')) === currentStep) {
                item.classList.add('active');
            }
        });

        // Update Simulator Screens
        simScreens.forEach(screen => screen.classList.remove('active'));
        const activeSimScreen = document.getElementById(`sim-${currentStep}`);
        if (activeSimScreen) {
            activeSimScreen.classList.add('active');
        }

        // Update Address Bar URL depending on step
        updateAddressBar(currentStep);

        // Update Breadcrumbs
        updateBreadcrumbs(currentStep);

        // Update Footer Buttons & Progress
        progressCurrent.textContent = currentStep;
        
        if (currentStep === 0) {
            btnPrev.disabled = true;
        } else {
            btnPrev.disabled = false;
        }

        if (currentStep === totalSteps) {
            btnNext.querySelector('span').textContent = 'Concluir';
        } else {
            btnNext.querySelector('span').textContent = 'Avançar';
        }

        // Update Taskbar visibility
        const globalTaskbar = document.getElementById('global-sim-taskbar');
        if (globalTaskbar) {
            if (currentStep >= 3 && currentStep <= 10) {
                globalTaskbar.style.display = 'flex';
                
                // Highlight active icon based on modules
                const tbIcons = globalTaskbar.querySelectorAll('.tb-icon');
                tbIcons.forEach((icon, idx) => {
                    icon.classList.remove('active');
                    if (currentStep === 3 && idx === 16) {
                        icon.classList.add('active');
                    } else if (currentStep === 4 && idx === 3) {
                        icon.classList.add('active');
                    } else if ((currentStep >= 5 && currentStep <= 10) && idx === 0) {
                        icon.classList.add('active');
                    }
                });
            } else {
                globalTaskbar.style.display = 'none';
            }
        }

        // Handle specific auto-triggered simulations
        handleAutoSimulation(currentStep);
    }

    function updateAddressBar(step) {
        if (!addressBarUrl) return;
        if (step === 0) {
            addressBarUrl.textContent = "agaia.tjgo.jus.br/manual";
        } else if (step === 1 || step === 2) {
            addressBarUrl.textContent = "login.tjgo.jus.br/auth?app=agaia";
        } else if (step === 3) {
            addressBarUrl.textContent = "agaia.tjgo.jus.br/dashboard";
        } else if (step === 4) {
            addressBarUrl.textContent = "agaia.tjgo.jus.br/gestao-processos";
        } else if (step === 10) {
            addressBarUrl.textContent = "webmail.tjgo.jus.br";
        } else {
            addressBarUrl.textContent = "agaia.tjgo.jus.br/exec-chat-agaia";
        }
    }

    function updateBreadcrumbs(step) {
        if (step === 0) {
            breadcrumbParent.textContent = "Manual";
            breadcrumbCurrent.textContent = "Introdução";
        } else if (step >= 1 && step <= 2) {
            breadcrumbParent.textContent = "Identificação";
            breadcrumbCurrent.textContent = `Passo ${step} - Login`;
        } else if (step === 3) {
            breadcrumbParent.textContent = "Plataforma";
            breadcrumbCurrent.textContent = "Dashboard";
        } else if (step === 4) {
            breadcrumbParent.textContent = "Processos";
            breadcrumbCurrent.textContent = "Módulos";
        } else {
            breadcrumbCurrent.textContent = `Passo ${step - 1}`;
            if (step >= 5 && step <= 7) {
                breadcrumbParent.textContent = "Configurações";
            } else if (step === 8) {
                breadcrumbParent.textContent = "Geração";
            } else if (step === 9) {
                breadcrumbParent.textContent = "Resultado";
            } else if (step === 10) {
                breadcrumbParent.textContent = "Envio";
            }
        }
    }

    // ==========================================================================
    // 3. Auto Simulation Handlers (Step 8 Loader, etc.)
    // ==========================================================================

    function handleAutoSimulation(step) {
        // Step 8: Geração Automática (Loader simulation)
        if (step === 8) {
            progressFill.style.width = '0%';
            btnNext.disabled = true;
            btnPrev.disabled = true;

            let progress = 0;
            const interval = setInterval(() => {
                progress += 5;
                progressFill.style.width = `${progress}%`;
                
                if (progress >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        showToast("Minuta gerada com sucesso pela IA!", "success");
                        btnNext.disabled = false;
                        btnPrev.disabled = false;
                        updateNavigation(9); // Auto-advance to Step 9
                    }, 500);
                }
            }, 100); // Fills in 2 seconds
        }
    }

    // ==========================================================================
    // 4. Toast Notification Utility
    // ==========================================================================

    function showToast(message, type = "success") {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast-msg`;
        
        let iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="toast-msg-icon"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
        if (type === "warning") {
            toast.style.borderLeftColor = "var(--color-warning)";
            iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--color-warning)"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
        } else if (type === "info") {
            toast.style.borderLeftColor = "var(--color-blue)";
            iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--color-blue)"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
        }

        toast.innerHTML = `
            ${iconSvg}
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Remove toast from DOM after animation completes
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // ==========================================================================
    // 5. Setup Guide Navigation Click Listeners
    // ==========================================================================

    // Sidebar navigation clicks
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetStep = parseInt(item.getAttribute('data-step'));
            updateNavigation(targetStep);
        });
    });

    // Intro page flowchart card clicks
    flowCards.forEach(card => {
        card.addEventListener('click', () => {
            const targetStep = parseInt(card.getAttribute('data-target'));
            updateNavigation(targetStep);
            showToast(`Acessando o Passo ${targetStep}`, "info");
        });
    });

    // Prev / Next button clicks
    btnPrev.addEventListener('click', () => {
        if (currentStep > 0) {
            updateNavigation(currentStep - 1);
        }
    });

    btnNext.addEventListener('click', () => {
        if (currentStep < totalSteps) {
            updateNavigation(currentStep + 1);
        } else {
            // Reached conclusion
            showToast("Manual concluído! Obrigado por utilizar o guia.", "success");
            updateNavigation(0); // Restart
        }
    });

    // ==========================================================================
    // 6. Setup Simulator Interactive Control Listeners
    // ==========================================================================

    // Step 1: Login Submit Click
    loginSubmitBtn.addEventListener('click', () => {
        const username = loginUsernameInput.value.trim();
        if (username === '') {
            showToast("Insira o seu usuário de rede para prosseguir.", "warning");
            loginUsernameInput.focus();
            return;
        }
        showToast(`Login efetuado para o usuário ${username}.`, "success");
        updateNavigation(2); // Go to MFA
    });

    // Step 2: MFA Code Submit Click
    mfaSubmitBtn.addEventListener('click', () => {
        const code = mfaCodeInput.value.trim();
        if (code.length < 6) {
            showToast("Digite o código de 6 dígitos gerado no autenticador.", "warning");
            mfaCodeInput.focus();
            return;
        }
        showToast("Identidade de rede confirmada com sucesso!", "success");
        updateNavigation(3); // Go to Dashboard
    });

    mfaRestartLink.addEventListener('click', (e) => {
        e.preventDefault();
        showToast("Reiniciando identificação...", "info");
        updateNavigation(1); // Go back to login
    });

    // Step 3: Dashboard Card Click
    dashCardGestao.addEventListener('click', () => {
        showToast("Carregando módulos da Presidência...", "success");
        updateNavigation(4); // Go to Modules
    });

    // Step 4: Modules Card Click
    moduleCardExecChat.addEventListener('click', () => {
        showToast("Carregando ExecChatAgaia...", "success");
        updateNavigation(5); // Go to Form
    });

    // Step 5: ExecChatForm Interactions
    radioIntegracao.addEventListener('click', () => {
        showToast("Integração ativada! Carregando documentos do PROAD...", "info");
        setTimeout(() => {
            updateNavigation(6); // Auto-advance to Document selection
        }, 800);
    });

    proadNumberInput.addEventListener('change', () => {
        showToast("Número do PROAD registrado.", "info");
    });

    // Step 6: Tabela de documentos checkboxes
    docCheckboxes.forEach(chk => {
        chk.addEventListener('change', () => {
            // Apply selected styling on check/uncheck
            const tr = chk.closest('tr');
            if (chk.checked) {
                tr.classList.add('row-suggested-selected');
            } else {
                tr.classList.remove('row-suggested-selected');
            }

            // If user checked Parecer & Despacho, auto-suggest advancing
            if (chkDocParecer.checked && chkDocDespacho.checked) {
                showToast("Documentos recomendados selecionados! Pronto para executar.", "success");
                setTimeout(() => {
                    updateNavigation(7); // Auto-advance to Settings and Execution
                }, 1000);
            }
        });
    });

    // Step 7: Execution Action Click
    btnTriggerExecutar.addEventListener('click', () => {
        updateNavigation(8); // Go to loader screen
    });

    // Step 9: Minuta copy action click
    btnSimCopiar.addEventListener('click', () => {
        // Copy content to real user clipboard
        const textToCopy = oficioTextContent.textContent;
        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                clipboardText = textToCopy;
                showToast("Minuta copiada com sucesso para a área de transferência!", "success");
                
                // Visual feedback on button
                btnSimCopiar.textContent = "Copiado! ✓";
                btnSimCopiar.style.backgroundColor = "var(--color-success-bg)";
                btnSimCopiar.style.color = "#155724";
                
                setTimeout(() => {
                    btnSimCopiar.textContent = "Copiar";
                    btnSimCopiar.style.backgroundColor = "";
                    btnSimCopiar.style.color = "";
                    updateNavigation(10); // Auto-advance to Zimbra
                }, 1500);
            })
            .catch(err => {
                console.error("Clipboard copy failed: ", err);
                showToast("Erro ao copiar. Por favor, selecione e copie manualmente.", "warning");
            });
    });

    // Step 10: Zimbra Client actions
    btnZimbraPasteShortcut.addEventListener('click', () => {
        // Paste the text
        if (clipboardText) {
            zimbraEmailBody.value = clipboardText;
            showToast("Minuta do ofício colada com sucesso!", "success");
        } else {
            // Fallback if they didn't copy via the simulator button
            const defaultText = oficioTextContent.textContent;
            zimbraEmailBody.value = defaultText;
            showToast("Minuta padrão inserida no e-mail.", "info");
        }
        btnZimbraPasteShortcut.style.display = 'none'; // Hide helper once pasted
    });

    // Listen for manual ctrl+v pasting inside Zimbra body textarea
    zimbraEmailBody.addEventListener('paste', (e) => {
        btnZimbraPasteShortcut.style.display = 'none';
        showToast("Minuta colada via teclado.", "success");
    });

    btnZimbraEnviar.addEventListener('click', () => {
        const bodyContent = zimbraEmailBody.value.trim();
        if (bodyContent === '') {
            showToast("O corpo do e-mail está vazio. Cole a minuta antes de enviar.", "warning");
            zimbraEmailBody.focus();
            return;
        }
        showToast("Ofício enviado com sucesso!", "success");
        setTimeout(() => {
            showToast("Manual concluído! Obrigado por utilizar o guia.", "success");
            updateNavigation(0);
        }, 1200);
    });

    // Step 11: ChatAgaia active simulation
    if (btnSendChatMsg) {
        btnSendChatMsg.addEventListener('click', () => {
            sendChatMessage();
        });
    }

    if (chatUserInputText) {
        chatUserInputText.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }

    function sendChatMessage() {
        if (!chatUserInputText || !chatHistoryList) return;
        const userText = chatUserInputText.value.trim();
        if (userText === '') return;

        // Append user bubble
        const userBubble = document.createElement('div');
        userBubble.className = 'chat-bubble chat-user';
        userBubble.textContent = userText;
        chatHistoryList.appendChild(userBubble);
        
        chatUserInputText.value = '';
        chatHistoryList.scrollTop = chatHistoryList.scrollHeight;

        // Generate auto response simulation after 1 second
        setTimeout(() => {
            const botBubble = document.createElement('div');
            botBubble.className = 'chat-bubble chat-assistant';
            
            // Context responses
            if (userText.toLowerCase().includes('data') || userText.toLowerCase().includes('período')) {
                botBubble.innerHTML = `<strong>AGAIA:</strong> Entendido! Atualizei o período de usufruto de plantão na minuta para 20 a 23 de outubro de 2026. Verifique o documento atualizado.`;
                oficioTextContent.textContent = oficioTextContent.textContent.replace("26 a 28 de agosto de 2026", "20 a 23 de outubro de 2026");
            } else if (userText.toLowerCase().includes('nome') || userText.toLowerCase().includes('juiz') || userText.toLowerCase().includes('juíza')) {
                botBubble.innerHTML = `<strong>AGAIA:</strong> Alterado o destinatário para a magistrada substituta automática conforme sua solicitação.`;
            } else {
                botBubble.innerHTML = `<strong>AGAIA:</strong> Minuta analisada e ajustada de acordo com as instruções: "${userText}". O texto atualizado já está disponível no painel de resultados.`;
            }
            
            chatHistoryList.appendChild(botBubble);
            chatHistoryList.scrollTop = chatHistoryList.scrollHeight;
            showToast("Minuta atualizada via ChatAgaia!", "success");
        }, 1200);
    }

    // Step 11: Limpar button (Reset) click
    if (btnSimLimpar) {
        btnSimLimpar.addEventListener('click', () => {
            // Reset states
            clipboardText = '';
            zimbraEmailBody.value = '';
            btnZimbraPasteShortcut.style.display = 'block';
            
            // Reset checkboxes
            docCheckboxes.forEach(chk => {
                chk.checked = false;
                chk.closest('tr').classList.remove('row-suggested-selected');
            });

            // Reset text in result body
            oficioTextContent.textContent = `A Sua Excelência a Senhora
Doutora CORACI PEREIRA DA SILVA
Juíza de Direito da 2ª Vara de Família e Sucessões da Comarca de Rio Verde
Rio Verde – GO

Assunto: Compensação de 3 (três) dias trabalhados em plantões judiciários, para usufruto no período de 26 a 28 de agosto de 2026.

Senhora Juíza de Direito,

De ordem do Presidente deste egrégio Tribunal de Justiça, Desembargador Leandro Crispim, encaminho a Vossa Excelência o inteiro teor do Despacho/Ofício proferido nos autos do PROAD nº 202607000767614, para conhecimento, solicitando que informe ao magistrado que atua em sua substituição automática sobre o decidido no despacho.

Respeitosamente,

ANDRYA FERREIRA BORGES QUEIROZ
Secretária-Executiva da Presidência
Tribunal de Justiça do Estado de Goiás`;

            // Clear chat history back to initial state
            if (chatHistoryList) {
                chatHistoryList.innerHTML = `
                    <div class="chat-bubble chat-system">
                        <strong>AGAIA:</strong> Minuta gerada com sucesso! Você pode usar o chat abaixo para solicitar ajustes ou refinamentos a esta minuta.
                    </div>
                    <div class="chat-bubble chat-user">
                        Ajuste a assinatura para incluir o cargo do substituto automático.
                    </div>
                    <div class="chat-bubble chat-assistant">
                        Entendido! Assinatura e orientações atualizadas no documento da direita.
                    </div>
                `;
            }

            showToast("Interface limpa e redefinida com sucesso!", "success");
            
            // Return to Dashboard step (Step 3) or Intro (Step 0)
            updateNavigation(3); 
        });
    }

    // ==========================================================================
    // 7. Initial Run
    // ==========================================================================
    updateNavigation(0);
});
