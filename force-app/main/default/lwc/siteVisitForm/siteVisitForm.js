import { LightningElement, api, track, wire } from 'lwc';
import { createRecord } from 'lightning/uiRecordApi';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import { getPicklistValues } from 'lightning/uiObjectInfoApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';
import USER_ID from '@salesforce/user/Id';
import searchLeadsByNameAndPhone from '@salesforce/apex/LeadSearchController.searchLeadsByNameAndPhone';

// Object references
import SITE_VISIT_OBJECT from '@salesforce/schema/Site_Visit__c';

// Site_Visit__c field references
import LEAD_FIELD from '@salesforce/schema/Site_Visit__c.Lead__c';
import GRE_NAME_FIELD from '@salesforce/schema/Site_Visit__c.GRE_Name__c';
import ACTUAL_VISIT_DATE_TIME_FIELD from '@salesforce/schema/Site_Visit__c.Actual_Visit_Date_Time__c';
import VISIT_STATUS_FIELD from '@salesforce/schema/Site_Visit__c.Visit_Status__c';
import CUSTOMER_NAME_FIELD from '@salesforce/schema/Site_Visit__c.Customer_Name__c';
import EMAIL_FIELD from '@salesforce/schema/Site_Visit__c.Email__c';
import PHONE_FIELD from '@salesforce/schema/Site_Visit__c.Phone_No__c';
import LEAD_NAME_FIELD_SV from '@salesforce/schema/Site_Visit__c.Lead_Name__c';
import LEAD_EMAIL_FIELD_SV from '@salesforce/schema/Site_Visit__c.Lead_Email__c';
import LEAD_PHONE_FIELD_SV from '@salesforce/schema/Site_Visit__c.Lead_Phone__c';
import LEAD_COMPANY_FIELD_SV from '@salesforce/schema/Site_Visit__c.Lead_Company__c';
import LEAD_BUDGET_FIELD_SV from '@salesforce/schema/Site_Visit__c.Lead_Budget__c';
import CUSTOMER_FEEDBACK_FIELD from '@salesforce/schema/Site_Visit__c.Customer_Feedback__c';
import CUSTOMER_INTEREST_FIELD from '@salesforce/schema/Site_Visit__c.Customer_Interest_After_Visit__c';
import GRE_REMARKS_FIELD from '@salesforce/schema/Site_Visit__c.GRE_Remarks__c';
import HANDOVER_STATUS_FIELD from '@salesforce/schema/Site_Visit__c.Handover_Status__c';

// Lead field references
import LEAD_NAME_FIELD from '@salesforce/schema/Lead.Name';
import LEAD_EMAIL_FIELD from '@salesforce/schema/Lead.Email';
import LEAD_PHONE_FIELD from '@salesforce/schema/Lead.Phone';
import LEAD_COMPANY_FIELD from '@salesforce/schema/Lead.Company';
import LEAD_BUDGET_FIELD from '@salesforce/schema/Lead.Budget__c';

// Picklist field references for getPicklistValues
import VISIT_STATUS_PICKLIST from '@salesforce/schema/Site_Visit__c.Visit_Status__c';
import CUSTOMER_INTEREST_PICKLIST from '@salesforce/schema/Site_Visit__c.Customer_Interest_After_Visit__c';
import HANDOVER_STATUS_PICKLIST from '@salesforce/schema/Site_Visit__c.Handover_Status__c';

export default class SiteVisitForm extends NavigationMixin(LightningElement) {
    @api recordId; // Populated when placed on a Lead Record Page

    /* ----------------------------------------------------------------
       Screen state
    ---------------------------------------------------------------- */

    @track currentScreen = 1; // 1 = Visitor Search, 2 = Visit Details

    get showScreen1() {
        return this.currentScreen === 1;
    }

    get showScreen2() {
        return this.currentScreen === 2;
    }

    get hasSearchResults() {
        return this.searchResults && this.searchResults.length > 0;
    }

    /* ----------------------------------------------------------------
       Screen 1 - Visitor Search
    ---------------------------------------------------------------- */

    @track visitorFirstName = '';
    @track visitorPhone = '';
    @track searchResults = [];
    @track selectedLead = null; // { Id, Name, Email, Phone, Company, Budget__c }

    /* ----------------------------------------------------------------
       Screen 2 - Site Visit Details
    ---------------------------------------------------------------- */

    @track siteVisit = {
        Lead__c: '',
        GRE_Name__c: USER_ID,
        Actual_Visit_Date_Time__c: '',
        Visit_Status__c: 'Scheduled',
        Customer_Name__c: '',
        Email__c: '',
        Phone_No__c: '',
        Lead_Name__c: '',
        Lead_Email__c: '',
        Lead_Phone__c: '',
        Lead_Company__c: '',
        Lead_Budget__c: '',
        Customer_Feedback__c: '',
        Customer_Interest_After_Visit__c: '',
        GRE_Remarks__c: '',
        Handover_Status__c: ''
    };

    @track visitStatusOptions = [];
    @track customerInterestOptions = [];
    @track handoverStatusOptions = [];

    @track isLoading = false;
    @track isSubmitting = false;

    /* ----------------------------------------------------------------
       Picklist wires
    ---------------------------------------------------------------- */

    @wire(getPicklistValues, {
        objectApiName: SITE_VISIT_OBJECT,
        fieldApiName: VISIT_STATUS_PICKLIST
    })
    wiredVisitStatus({ error, data }) {
        if (data) {
            this.visitStatusOptions = data.values.map((v) => ({
                label: v.label,
                value: v.value
            }));
        } else if (error) {
            console.error('Error loading Visit Status picklist:', error);
        }
    }

    @wire(getPicklistValues, {
        objectApiName: SITE_VISIT_OBJECT,
        fieldApiName: CUSTOMER_INTEREST_PICKLIST
    })
    wiredCustomerInterest({ error, data }) {
        if (data) {
            this.customerInterestOptions = data.values.map((v) => ({
                label: v.label,
                value: v.value
            }));
        } else if (error) {
            console.error('Error loading Customer Interest picklist:', error);
        }
    }

    @wire(getPicklistValues, {
        objectApiName: SITE_VISIT_OBJECT,
        fieldApiName: HANDOVER_STATUS_PICKLIST
    })
    wiredHandoverStatus({ error, data }) {
        if (data) {
            this.handoverStatusOptions = data.values.map((v) => ({
                label: v.label,
                value: v.value
            }));
        } else if (error) {
            console.error('Error loading Handover Status picklist:', error);
        }
    }

    /* ----------------------------------------------------------------
       connectedCallback
    ---------------------------------------------------------------- */

    connectedCallback() {
        // If on a Lead Record Page, use the recordId as initial Lead context
        if (this.recordId) {
            this.siteVisit.Lead__c = this.recordId;
        }
    }

    /* ----------------------------------------------------------------
       Screen 1 - Visitor Search
    ---------------------------------------------------------------- */

    handleVisitorFirstNameChange(event) {
        this.visitorFirstName = event.target.value;
    }

    handleVisitorPhoneChange(event) {
        this.visitorPhone = event.target.value;
    }

    async handleSearchLeads() {
        if (!this.visitorFirstName && !this.visitorPhone) {
            this.showToast('Validation Error', 'Please enter First Name or Phone No to search.', 'error');
            return;
        }

        this.isLoading = true;

        try {
            const results = await searchLeadsByNameAndPhone({
                firstName: this.visitorFirstName,
                phone: this.visitorPhone
            });

            this.searchResults = (results || []).map((lead) => ({
                ...lead,
                label: lead.Name + ' - ' + (lead.Phone || 'No Phone')
            }));

            if (this.searchResults.length === 0) {
                this.showToast('No Results', 'No Lead found with the given First Name and Phone No. You can still proceed without selecting a Lead.', 'info');
            }
        } catch (error) {
            console.error('Error searching leads:', error);
            this.showToast('Error', 'Failed to search Leads. Please try again.', 'error');
        } finally {
            this.isLoading = false;
        }
    }

    handleLeadSelect(event) {
        const leadId = event.target.dataset.id;
        const lead = this.searchResults.find((l) => l.Id === leadId);

        if (!lead) {
            return;
        }

        this.selectedLead = lead;

        // Pre-fill siteVisit fields from selected Lead
        this.siteVisit.Lead__c = lead.Id;
        this.siteVisit.Lead_Name__c = lead.Name || '';
        this.siteVisit.Lead_Email__c = lead.Email || '';
        this.siteVisit.Lead_Phone__c = lead.Phone || '';
        this.siteVisit.Lead_Company__c = lead.Company || '';
        this.siteVisit.Lead_Budget__c = lead.Budget__c || null;

        // Pre-fill editable customer fields
        this.siteVisit.Customer_Name__c = lead.Name || '';
        this.siteVisit.Email__c = lead.Email || '';
        this.siteVisit.Phone_No__c = lead.Phone || '';
    }

    handleClearLead() {
        this.selectedLead = null;
        this.siteVisit.Lead__c = '';
        this.siteVisit.Lead_Name__c = '';
        this.siteVisit.Lead_Email__c = '';
        this.siteVisit.Lead_Phone__c = '';
        this.siteVisit.Lead_Company__c = '';
        this.siteVisit.Lead_Budget__c = null;
        this.siteVisit.Customer_Name__c = '';
        this.siteVisit.Email__c = '';
        this.siteVisit.Phone_No__c = '';
    }

    /* ----------------------------------------------------------------
       Screen navigation
    ---------------------------------------------------------------- */

    handleNextToScreen2() {
        // Validate Screen 1 mandatory fields
        if (!this.visitorFirstName || !this.visitorPhone) {
            this.showToast('Validation Error', 'First Name and Phone No are required on Screen 1.', 'error');
            return;
        }

        this.currentScreen = 2;
    }

    handleBackToScreen1() {
        this.currentScreen = 1;
    }

    /* ----------------------------------------------------------------
       Screen 2 - Field change handlers
    ---------------------------------------------------------------- */

    handleCustomerNameChange(event) {
        this.siteVisit.Customer_Name__c = event.target.value;
    }

    handleEmailChange(event) {
        this.siteVisit.Email__c = event.target.value;
    }

    handlePhoneChange(event) {
        this.siteVisit.Phone_No__c = event.target.value;
    }

    handleVisitDateTimeChange(event) {
        this.siteVisit.Actual_Visit_Date_Time__c = event.target.value;
    }

    handleVisitStatusChange(event) {
        this.siteVisit.Visit_Status__c = event.target.value;
    }

    handleCustomerFeedbackChange(event) {
        this.siteVisit.Customer_Feedback__c = event.target.value;
    }

    handleCustomerInterestChange(event) {
        this.siteVisit.Customer_Interest_After_Visit__c = event.target.value;
    }

    handleGRERemarksChange(event) {
        this.siteVisit.GRE_Remarks__c = event.target.value;
    }

    handleHandoverStatusChange(event) {
        this.siteVisit.Handover_Status__c = event.target.value;
    }

    handleGRENameChange(event) {
        this.siteVisit.GRE_Name__c = event.target.value;
    }

    /* ----------------------------------------------------------------
       Validation - Screen 2 mandatory fields
    ---------------------------------------------------------------- */

    validateForm() {
        const errors = [];

        if (!this.siteVisit.Lead__c) {
            errors.push('Lead is required.');
        }
        if (!this.siteVisit.GRE_Name__c) {
            errors.push('GRE Name is required.');
        }
        if (!this.siteVisit.Actual_Visit_Date_Time__c) {
            errors.push('Actual Visit Date & Time is required.');
        }
        if (!this.siteVisit.Visit_Status__c) {
            errors.push('Visit Status is required.');
        }
        if (!this.siteVisit.Customer_Name__c) {
            errors.push('Customer Name is required.');
        }
        if (!this.siteVisit.Email__c) {
            errors.push('Email is required.');
        }
        if (!this.siteVisit.Phone_No__c) {
            errors.push('Phone No is required.');
        }

        return errors;
    }

    /* ----------------------------------------------------------------
       Submit handler - create Site_Visit__c via createRecord
    ---------------------------------------------------------------- */

    async handleSubmit() {
        const errors = this.validateForm();
        if (errors.length > 0) {
            errors.forEach((err) => this.showToast('Validation Error', err, 'error'));
            return;
        }

        if (this.isSubmitting) {
            return; // Prevent duplicate submissions
        }

        this.isSubmitting = true;

        try {
            const recordInput = {
                apiName: SITE_VISIT_OBJECT,
                fields: {
                    Lead__c: this.siteVisit.Lead__c,
                    GRE_Name__c: this.siteVisit.GRE_Name__c,
                    Actual_Visit_Date_Time__c: this.siteVisit.Actual_Visit_Date_Time__c,
                    Visit_Status__c: this.siteVisit.Visit_Status__c,
                    Customer_Name__c: this.siteVisit.Customer_Name__c,
                    Email__c: this.siteVisit.Email__c,
                    Phone_No__c: this.siteVisit.Phone_No__c,
                    Lead_Name__c: this.siteVisit.Lead_Name__c,
                    Lead_Email__c: this.siteVisit.Lead_Email__c,
                    Lead_Phone__c: this.siteVisit.Lead_Phone__c,
                    Lead_Company__c: this.siteVisit.Lead_Company__c,
                    Lead_Budget__c: this.siteVisit.Lead_Budget__c,
                    Customer_Feedback__c: this.siteVisit.Customer_Feedback__c,
                    Customer_Interest_After_Visit__c:
                        this.siteVisit.Customer_Interest_After_Visit__c,
                    GRE_Remarks__c: this.siteVisit.GRE_Remarks__c,
                    Handover_Status__c: this.siteVisit.Handover_Status__c
                }
            };

            const record = await createRecord(recordInput);

            this.showToast(
                'Success',
                'Site Visit record has been created successfully.',
                'success'
            );

            // Reset to Screen 1
            this.resetForm();

        } catch (error) {
            console.error('Error creating Site Visit record:', error);
            const msg =
                error.body?.message ||
                error.message ||
                'An unexpected error occurred while creating the Site Visit record.';
            this.showToast('Error', msg, 'error');
        } finally {
            this.isSubmitting = false;
        }
    }

    /* ----------------------------------------------------------------
       Reset form to Screen 1
    ---------------------------------------------------------------- */

    resetForm() {
        this.currentScreen = 1;
        this.visitorFirstName = '';
        this.visitorPhone = '';
        this.searchResults = [];
        this.selectedLead = null;

        this.siteVisit = {
            Lead__c: '',
            GRE_Name__c: USER_ID,
            Actual_Visit_Date_Time__c: '',
            Visit_Status__c: 'Scheduled',
            Customer_Name__c: '',
            Email__c: '',
            Phone_No__c: '',
            Lead_Name__c: '',
            Lead_Email__c: '',
            Lead_Phone__c: '',
            Lead_Company__c: '',
            Lead_Budget__c: '',
            Customer_Feedback__c: '',
            Customer_Interest_After_Visit__c: '',
            GRE_Remarks__c: '',
            Handover_Status__c: ''
        };
    }

    /* ----------------------------------------------------------------
       Toast notification helper
    ---------------------------------------------------------------- */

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