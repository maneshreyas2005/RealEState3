import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class GreReviewSubmit extends LightningElement {
    // ---------- Inputs from previous screens ----------
    @api selectedProjectName;
    @api customerName;
    @api customerType;
    @api customerMobile;
    @api customerEmail;
    @api customerCompany;
    @api customerOccupation;
    @api customerBudget;
    @api buyingTimeline;
    @api purposeOfPurchase;
    @api familySize;
    @api maritalStatus;
    @api existingProperty;
    @api siteVisitDate;
    @api greName;
    @api customerInterestLevel;
    @api visitOutcome;
    @api visitStatus;
    @api customerRemarks;
    @api isNewCustomer;

    // ---------- Outputs ----------
    @api confirmSubmit;

    // ---------- State ----------
    @track isConfirmed = false;
    @track validationErrors = [];

    // ---------- Getters ----------
    get cardTitle() {
        return 'Step 5: Review and Submit';
    }

    get cardIcon() {
        return 'standard:check';
    }

    get hasValidationErrors() {
        return this.validationErrors && this.validationErrors.length > 0;
    }

    get isSubmitDisabled() {
        return !this.isConfirmed || this.hasValidationErrors;
    }

    get showPersonalInfo() {
        return this.isNewCustomer;
    }

    // ---------- Handlers ----------
    handleConfirmChange(event) {
        this.isConfirmed = event.target.checked;
        this.confirmSubmit = this.isConfirmed;
    }

    handleConfirmSubmit() {
        this.validationErrors = [];

        // Final validation: ensure all mandatory data is present
        if (!this.customerName) {
            this.validationErrors.push('Customer Name is missing.');
        }
        if (!this.customerMobile) {
            this.validationErrors.push('Mobile Number is missing.');
        }
        if (!this.selectedProjectName) {
            this.validationErrors.push('Project is missing.');
        }
        if (!this.siteVisitDate) {
            this.validationErrors.push('Site Visit Date is missing.');
        }
        if (!this.greName) {
            this.validationErrors.push('GRE Name is missing.');
        }
        if (!this.visitStatus) {
            this.validationErrors.push('Visit Status is missing.');
        }
        if (!this.customerInterestLevel) {
            this.validationErrors.push('Customer Interest Level is missing.');
        }

        if (this.validationErrors.length > 0) {
            this.showToast('Validation Error', this.validationErrors.join(' '), 'error');
            this.confirmSubmit = false;
            return;
        }

        if (!this.isConfirmed) {
            this.showToast('Confirmation Required', 'Please confirm the information is correct before submitting.', 'info');
            this.confirmSubmit = false;
            return;
        }

        this.confirmSubmit = true;
        this.showToast('Ready to Submit', 'All information verified. Proceeding to save...', 'success');
    }

    handleBack() {
        this.confirmSubmit = false;
        this.dispatchEvent(
            new CustomEvent('back', {
                bubbles: true,
                composed: true
            })
        );
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: title,
                message: message,
                variant: variant,
                mode: 'dismissable'
            })
        );
    }

    // Helper to display dash for empty values
    formatValue(value) {
        return value || '—';
    }
}
