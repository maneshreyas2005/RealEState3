import { createElement } from '@lwc/engine-dom';
import { createRecord } from 'lightning/uiRecordApi';
import LeadGenerationForm from 'c/leadGenerationForm';

// Mock uiRecordApi so no real Lead is created during tests
jest.mock('lightning/uiRecordApi', () => ({
    createRecord: jest.fn(() => Promise.resolve({ id: 'a00RM00000XXXXXXX' }))
}));

// Flush the microtask queue enough times for LWC's reactive re-render to complete.
const flushPromises = async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
};

describe('c-lead-generation-form', () => {
    const PROJECT_ID = 'a01RM00000XXXXXXX';
    const PROJECT_RECORD_EVENT = new CustomEvent('change', {
        detail: { recordId: PROJECT_ID }
    });
    const PROJECT_CLEAR_EVENT = new CustomEvent('change', {
        detail: { recordId: null }
    });

    afterEach(() => {
        // The jsdom instance is shared across test cases in a single file so reset the DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    // Stub reportValidity() so the component's client-side validation passes
    // in jsdom (custom-element constraint validation is unreliable there).
    // Real change events still populate formData exactly as the browser would.
    const fillRequiredFields = (element) => {
        const allInputs = element.shadowRoot.querySelectorAll(
            'lightning-input, lightning-combobox, lightning-textarea'
        );
        allInputs.forEach(input => {
            input.reportValidity = () => true;
        });
        // Template order for lightning-input: firstName, lastName, email, phone, city
        const textInputs = element.shadowRoot.querySelectorAll('lightning-input');
        const values = ['John', 'Doe', 'john.doe@example.com', '5551234567'];
        textInputs.forEach((input, index) => {
            if (index >= values.length) {
                return;
            }
            input.value = values[index];
            input.dispatchEvent(new CustomEvent('change'));
        });
    };

    it('renders the Project lookup picker instead of a free-text input', () => {
        const element = createElement('c-lead-generation-form', {
            is: LeadGenerationForm
        });
        document.body.appendChild(element);

        const picker = element.shadowRoot.querySelector('lightning-record-picker');
        expect(picker).not.toBeNull();
        expect(picker.label).toBe('Project');
        expect(picker.objectApiName).toBe('Project__c');

        const legacyInput = element.shadowRoot.querySelector(
            'lightning-input[name="interestedProject"]'
        );
        expect(legacyInput).toBeNull();
    });

    it('maps the selected Project record ID to Lead.Project__c on submit', async () => {
        const element = createElement('c-lead-generation-form', {
            is: LeadGenerationForm
        });
        document.body.appendChild(element);

        const picker = element.shadowRoot.querySelector('lightning-record-picker');
        picker.dispatchEvent(PROJECT_RECORD_EVENT);

        fillRequiredFields(element);

        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();

        await flushPromises();

        expect(createRecord).toHaveBeenCalledTimes(1);
        const recordInput = createRecord.mock.calls[0][0];
        expect(recordInput.apiName).toBe('Lead');
        expect(recordInput.fields).toHaveProperty('Project__c', PROJECT_ID);
    });

    it('clears the Project selection so Project__c is not mapped on submit', async () => {
        const element = createElement('c-lead-generation-form', {
            is: LeadGenerationForm
        });
        document.body.appendChild(element);

        const picker = element.shadowRoot.querySelector('lightning-record-picker');
        // Select a project, then clear it
        picker.dispatchEvent(PROJECT_RECORD_EVENT);
        picker.dispatchEvent(PROJECT_CLEAR_EVENT);

        fillRequiredFields(element);

        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();

        await flushPromises();

        expect(createRecord).toHaveBeenCalledTimes(1);
        const recordInput = createRecord.mock.calls[0][0];
        expect(recordInput.fields).not.toHaveProperty('Project__c');
    });

    it('does not map Project__c when no project is selected', async () => {
        const element = createElement('c-lead-generation-form', {
            is: LeadGenerationForm
        });
        document.body.appendChild(element);

        fillRequiredFields(element);

        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();

        await flushPromises();

        expect(createRecord).toHaveBeenCalledTimes(1);
        const recordInput = createRecord.mock.calls[0][0];
        expect(recordInput.fields).not.toHaveProperty('Project__c');
    });

    it('shows a success message on successful submit', async () => {
        const element = createElement('c-lead-generation-form', {
            is: LeadGenerationForm
        });
        document.body.appendChild(element);

        fillRequiredFields(element);

        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();

        await flushPromises();

        const successDiv = element.shadowRoot.querySelector(
            '.slds-text-color_success'
        );
        expect(successDiv).not.toBeNull();
        expect(successDiv.textContent).toContain(
            'Lead created successfully!'
        );
    });

    it('shows an error message when createRecord fails', async () => {
        createRecord.mockRejectedValueOnce({
            body: { message: 'Something went wrong' }
        });

        const element = createElement('c-lead-generation-form', {
            is: LeadGenerationForm
        });
        document.body.appendChild(element);

        fillRequiredFields(element);

        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();

        await flushPromises();

        const errorDiv = element.shadowRoot.querySelector(
            '.slds-text-color_error'
        );
        expect(errorDiv).not.toBeNull();
        expect(errorDiv.textContent).toContain('Something went wrong');
    });
});
