import { View } from './view.js';
import { TranslationService } from './translationService.js';

const view = new View();
const service = new TranslationService();

let initialized = false;

view.setYear();

view.onFormSubmit(async (event) => {
    event.preventDefault();

    const question = view.getQuestionText();
    if (!question) return;

    try {
        // 🔥 PRIMEIRO CLICK → inicializa IA
        if (!initialized) {
            view.setOutput("⏳ Inicializando IA (pode demorar na primeira vez...)");

            await service.initialize();

            initialized = true;
        }

        view.setOutput("💬 Processando...");

        const translated = await service.translateToPortuguese(question);

        view.setOutput(`Pergunta:\n${question}\n\nTradução:\n${translated}`);

    } catch (err) {
        console.error(err);
        view.setOutput(`❌ ${err.message}`);
    }
});