import { AIService } from './services/aiService.js';
import { TranslationService } from './services/translationService.js';
import { View } from './views/view.js';
import { FormController } from './controllers/formController.js';

(async function main() {
    const aiService = new AIService();
    const translationService = new TranslationService();
    const view = new View();

    view.setYear();

    const errors = await aiService.checkRequirements();
    if (errors) {
        view.showError(errors);
        return;
    }

    const params = await aiService.getParams();
    view.initializeParameters(params);

    const controller = new FormController(aiService, translationService, view);
    controller.setupEventListeners();

    console.log('Application initialized successfully');
})();
