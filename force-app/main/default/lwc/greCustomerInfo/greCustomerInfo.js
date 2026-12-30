import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class GreCustomerInfo extends LightningElement {
    // ---------- Inputs from Screen 2 ----------
    @api customerId;
    @api customerType;
    @api customerName;
    @api customerMobile;
    @api customerEmail;
    @api customerCompany;
    @api isConvertedLead;
    @api isNewCustomer;

    // ---------- Outputs to downstream screens ----------
    @api outCustomerName;
    @api outCustomerMobile;
    @api outCustomerEmail;
    @api outCustomerCompany;
    @api outCustomerOccupation;
    @api outCustomerBudget;
    @api outBuyingTimeline;
    @api outPurposeOfPurchase;
    @api outFamilySize;
    @api outMaritalStatus;
    @api outExistingProperty;
    @api outIsNewCustomer;

    // ---------- Edit state for new customer ----------
    @track editing = {
        name: '',
        mobile: '',
        email: '',
        company: '',
        occupation: '',
        budget: '',
        buyingTimeline: '',
        purposeOfPurchase: '',
        familySize: '',
        maritalStatus: '',
        existingProperty: ''
    };
    @track validationErrors = [];

    // ---------- Getters ----------
    get cardTitle() {
        return this.showNewCustomerForm ? 'Step 3: New Customer Details' : 'Step 3: Existing Customer Details';
    }

    get cardIcon() {
        return this.showNewCustomerForm ? 'standard:new_contact' : 'standard:contact';
    }

    get isExistingCustomer() {
        return this.customerType === 'Lead' || this.customerType === 'Contact';
    }

    get showNewCustomerForm() {
        return this.isNewCustomer || this.customerType === 'New';
    }

    get existingMobile() {
        return this.customerMobile || '';
    }

    get existingEmail() {
        return this.customerEmail || '';
    }

    get existingCompany() {
        return this.customerCompany || '';
    }

    get showExistingCustomerInfo() {
        return this.isExistingCustomer && !this.isNewCustomer;
    }

    // Picklist options
    get buyingTimelineOptions() {
        return [
            { label: '0-3 Months', value: '0-3 Months' },
            { label: '3-6 Months', value: '3-6 Months' },
            { label: '6-12 Months', value: '6-12 Months' },
            { label: '12+ Months', value: '12+ Months' },
            { label: 'Not Decided', value: 'Not Decided' }
        ];
    }

    get purposeOfPurchaseOptions() {
        return [
            { label: 'Self Use', value: 'Self Use' },
            { label: 'Investment', value: 'Investment' },
            { label: 'Both', value: 'Both' }
        ];
    }

    get familySizeOptions() {
        return [
            { label: '1', value: '1' },
            { label: '2', value: '2' },
            { label: '3', value: '3' },
            { label: '4', value: '4' },
            { label: '5+', value: '5+' }
        ];
    }

    get maritalStatusOptions() {
        return [
            { label: 'Single', value: 'Single' },
            { label: 'Married', value: 'Married' },
            { label: 'Divorced', value: 'Divorced' },
            { label: 'Widowed', value: 'Widowed' }
        ];
    }

    get existingPropertyOptions() {
        return [
            { label: 'Yes', value: 'Yes' },
            { label: 'No', value: 'No' }
        ];
    }

    // ---------- Lifecycle ----------
    connectedCallback() {
        if (this.showNewCustomerForm) {
            this.editing.name = this.customerName || '';
            this.editing.mobile = this.customerMobile || '';
            this.editing.email = this.customerEmail || '';
            this.editing.company = this.customerCompany || '';
        }
        this.syncOutputs();
    }

    // ---------- Field change handlers ----------
    handleNameChange(event) {
        this.editing.name = event.target.value;
        this.syncOutputs();
    }

    handleMobileChange(event) {
        this.editing.mobile = event.target.value;
        this.syncOutputs();
    }

    handleEmailChange(event) {
        this.editing.email = event.target.value;
        this.syncOutputs();
    }

    handleCompanyChange(event) {
        this.editing.company = event.target.value;
        this.syncOutputs();
    }

    handleOccupationChange(event) {
        this.editing.occupation = event.target.value;
        this.syncOutputs();
    }

    handleBudgetChange(event) {
        this.editing.budget = event.target.value;
        this.syncOutputs();
    }

    handleBuyingTimelineChange(event) {
        this.editing.buyingTimeline = event.target.value;
        this.syncOutputs();
    }

    handlePurposeOfPurchaseChange(event) {
        this.editing.purposeOfPurchase = event.target.value;
        this.syncOutputs();
    }

    handleFamilySizeChange(event) {
        this.editing.familySize = event.target.value;
        this.syncOutputs();
    }

    handleMaritalStatusChange(event) {
        this.editing.maritalStatus = event.target.value;
        this.syncOutputs();
    }

    handleExistingPropertyChange(event) {
        this.editing.existingProperty = event.target.value;
        this.syncOutputs();
    }

    // ---------- Output sync & validation ----------
    syncOutputs() {
        this.outCustomerName = this.editing.name;
        this.outCustomerMobile = this.editing.mobile;
        this.outCustomerEmail = this.editing.email;
        this.outCustomerCompany = this.editing.company;
        this.outCustomerOccupation = this.editing.occupation;
        this.outCustomerBudget = this.editing.budget;
        this.outBuyingTimeline = this.editing.buyingTimeline;
        this.outPurposeOfPurchase = this.editing.purposeOfPurchase;
        this.outFamilySize = this.editing.familySize;
        this.outMaritalStatus = this.editing.maritalStatus;
        this.outExistingProperty = this.editing.existingProperty;
        this.outIsNewCustomer = this.showNewCustomerForm;
    }

    validate() {
        this.validationErrors = [];

        if (this.showNewCustomerForm) {
            if (!this.editing.name) {
                this.validationErrors.push('Customer Name is required.');
            }
            if (!this.editing.mobile) {
                this.validationErrors.push('Mobile Number is required.');
            }
            if (this.editing.email && !this.isValidEmail(this.editing.email)) {
                this.validationErrors.push('Please enter a valid email address.');
            }
        }

        if (this.validationErrors.length > 0) {
            this.showToast('Validation Error', this.validationErrors.join(' '), 'error');
            return false;
        }

        this.syncOutputs();
        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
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
