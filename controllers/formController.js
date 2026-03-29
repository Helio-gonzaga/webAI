export class FormController {
    constructor(aiService, translationService, view) {
        this.aiService = aiService;
        this.translationService = translationService;
        this.view = view;
        this.isGenerating = false;
    }

    setupEventListeners() {
        this.view.onTemperatureChange((e) => {
            this.view.updateTemperatureDisplay(e.target.value);
        });

        this.view.onTopKChange((e) => {
            this.view.updateTopKDisplay(e.target.value);
        });

        this.view.onFileChange((event) => {
            this.view.handleFilePreview(event);
        });

        this.view.onFileButtonClick(() => {
            this.view.triggerFileInput();
        });

        // 🔥 FORM SUBMIT (CORRIGIDO)
        this.view.onFormSubmit(async (event) => {
            event.preventDefault();

            if (this.isGenerating) {
                this.stopGeneration();
                return;
            }

            try {
                // 🔥 ESSENCIAL: criar Translator direto no evento
                if (!this.translationService.translator) {
                    this.view.setOutput("⏳ Inicializando tradução...");

                    this.translationService.translator = await Translator.create({
                        sourceLanguage: 'en',
                        targetLanguage: 'pt',
                        monitor(m) {
                            m.addEventListener('downloadprogress', (e) => {
                                const percent = ((e.loaded / e.total) * 100).toFixed(0);
                                console.log(`📦 ${percent}%`);
                            });
                        }
                    });

                    this.translationService.languageDetector = await LanguageDetector.create();
                }

                // 🔽 depois executa fluxo normal
                this.handleSubmit();

            } catch (error) {
                console.error(error);
                this.view.setOutput(`Erro: ${error.message}`);
            }
        });
    }

    async handleSubmit() {
        const question = this.view.getQuestionText();

        if (!question.trim()) return;

        try {
            const temperature = this.view.getTemperature();
            const topK = this.view.getTopK();
            const file = this.view.getFile();

            this.toggleButton(true);
            this.view.setOutput('Processing your question...');

            const aiResponseChunks = await this.aiService.createSession(
                question,
                temperature,
                topK,
                file
            );

            let fullResponse = '';

            for await (const chunk of aiResponseChunks) {
                if (this.aiService.isAborted()) break;

                fullResponse += chunk;
                this.view.setOutput(fullResponse);
            }

            // 🔥 tradução agora segura
            if (fullResponse && !this.aiService.isAborted()) {
                this.view.setOutput('Traduzindo resposta...');
                const translated = await this.translationService.translateToPortuguese(fullResponse);
                this.view.setOutput(translated);
            }

        } catch (error) {
            console.error(error);
            this.view.setOutput(`Erro: ${error.message}`);
        }

        this.toggleButton(false);
    }

    stopGeneration() {
        this.aiService.abort();
        this.toggleButton(false);
    }

    toggleButton(isGenerating) {
        this.isGenerating = isGenerating;

        if (isGenerating) {
            this.view.setButtonToStopMode();
        } else {
            this.view.setButtonToSendMode();
        }
    }
}