import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import USER_ID from '@salesforce/user/Id';

export default class GreSiteVisitDetails extends LightningElement {
    // ---------- Inputs from previous screens ----------
    @api selectedProjectId;
    @api selectedProjectName;
    @api greUserId;
    @api greUserName;

    // ---------- Outputs to downstream screens / save ----------
    @api outSelectedProjectId;
    @api outSelectedProjectName;
    @api outSiteVisitDate;
    @api outGREName;
    @api outCustomerInterestLevel;
    @api outVisitOutcome;
    @api outVisitStatus;
    @api outCustomerRemarks;

    // ---------- Edit state ----------
    @track visitDate = '';
    @track greName = USER_ID;
    @track customerInterestLevel = '';
    @track visitOutcome = '';
    @track visitStatus = 'Scheduled';
    @track customerRemarks = '';
    @track validationErrors = [];

    // ---------- Getters ----------
    get cardTitle() {
        return 'Step 4: Site Visit Details';
    }

    get cardIcon() {
        return 'standard:event';
    }

    // Picklist options matching Site_Visit_Info__c field value sets
    get interestLevelOptions() {
        return [
            { label: 'Cold', value: 'Cold' },
            { label: 'Warm', value: 'Warm' },
            { label: 'Hot', value: 'Hot' }
        ];
    }

    get visitOutcomeOptions() {
        return [
            { label: 'Booking Interested', value: 'Booking Interested' },
            { label: 'Interested', value: 'Interested' },
            { label: 'Need More Time', value: 'Need More Time' },
            { label: 'Negotiation Required', value: 'Negotiation Required' },
            { label: 'Not Interested', value: 'Not Interested' }
        ];
    }

    get visitStatusOptions() {
        return [
            { label: 'Scheduled', value: 'Scheduled' },
            { label: 'Completed', value: 'Completed' },
            { label: 'No Show', value: 'No Show' },
            { label: 'Cancelled', value: 'Cancelled' }
        ];
    }

    // ---------- Lifecycle ----------
    connectedCallback() {
        // Set defaults
        if (!this.greName && this.greUserId) {
            this.greName = this.greUserId;
        }
        if (!this.visitStatus) {
            this.visitStatus = 'Scheduled';
        }
        this.syncOutputs();
    }

    // ---------- Field change handlers ----------
    handleVisitDateChange(event) {
        this.visitDate = event.target.value;
        this.syncOutputs();
    }

    handleGRENameChange(event) {
        this.greName = event.target.value;
        this.syncOutputs();
    }

    handleCustomerInterestLevelChange(event) {
        this.customerInterestLevel = event.target.value;
        this.syncOutputs();
    }

    handleVisitOutcomeChange(event) {
        this.visitOutcome = event.target.value;
        this.syncOutputs();
    }

    handleVisitStatusChange(event) {
        this.visitStatus = event.target.value;
        this.syncOutputs();
    }

    handleCustomerRemarksChange(event) {
        this.customerRemarks = event.target.value;
        this.syncOutputs();
    }

    // ---------- Output sync & validation ----------
    syncOutputs() {
        this.outSelectedProjectId = this.selectedProjectId;
        this.outSelectedProjectName = this.selectedProjectName;
        this.outSiteVisitDate = this.visitDate;
        this.outGREName = this.greName;
        this.outCustomerInterestLevel = this.customerInterestLevel;
        this.outVisitOutcome = this.visitOutcome;
        this.outVisitStatus = this.visitStatus;
        this.outCustomerRemarks = this.customerRemarks;
    }

    validate() {
        this.validationErrors = [];

        if (!this.selectedProjectId) {
            this.validationErrors.push('Project is required.');
        }
        if (!this.visitDate) {
            this.validationErrors.push('Site Visit Date is required.');
        }
        if (!this.greName) {
            this.validationErrors.push('GRE Name is required.');
        }
        if (!this.visitStatus) {
            this.validationErrors.push('Visit Status is required.');
        }

        if (this.validationErrors.length > 0) {
            this.showToast('Validation Error', this.validationErrors.join(' '), 'error');
            return false;
        }

        this.syncOutputs();
        return true;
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
}
