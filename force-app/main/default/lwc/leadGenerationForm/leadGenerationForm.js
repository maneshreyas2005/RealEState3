import { LightningElement } from 'lwc';

import { createRecord } from 'lightning/uiRecordApi';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import { NavigationMixin } from 'lightning/navigation';

import LEAD_OBJECT from '@salesforce/schema/Lead';

import FIRST_NAME from '@salesforce/schema/Lead.FirstName';
import LAST_NAME from '@salesforce/schema/Lead.LastName';
import EMAIL from '@salesforce/schema/Lead.Email';
import PHONE from '@salesforce/schema/Lead.Phone';
import COMPANY from '@salesforce/schema/Lead.Company';
import STATUS from '@salesforce/schema/Lead.Status';
import LEAD_SOURCE from '@salesforce/schema/Lead.LeadSource';

import CITY from '@salesforce/schema/Lead.City';

import PROJECT from '@salesforce/schema/Lead.Project__c';
import PROPERTY_TYPE from '@salesforce/schema/Lead.Property_Type__c';
import BUDGET_RANGE from '@salesforce/schema/Lead.Budget_Range__c';
import ENQUIRY_MESSAGE from '@salesforce/schema/Lead.Enquiry_Message__c';

export default class LeadGenerationForm extends NavigationMixin(LightningElement) {

    formData = {};

    isLoading = false;

    successMessage = '';
    errorMessage = '';

    propertyTypeOptions = [
        { label: '1 BHK', value: '1 BHK' },
        { label: '2 BHK', value: '2 BHK' },
        { label: '3 BHK', value: '3 BHK' },
        { label: '4 BHK', value: '4 BHK' },
        { label: 'Villa', value: 'Villa' },
        { label: 'Plot', value: 'Plot' }
    ];

    budgetOptions = [
        { label: 'Below 65 Lakhs', value: 'Below 65 Lakhs' },
        { label: '65 Lakhs', value: '65 Lakhs' },
        { label: '65 Lakhs - 1 Crore', value: '65 Lakhs - 1 Crore' },
        { label: 'Above 1 Crore', value: 'Above 1 Crore' }
    ];

    // Capture form values
    handleChange(event) {

        const fieldName = event.target.name;
        const fieldValue = event.target.value;

        this.formData = {
            ...this.formData,
            [fieldName]: fieldValue
        };

    }

    // Handle Project lookup selection / clearing
    handleProjectChange(event) {
        this.formData = {
            ...this.formData,
            project: event.detail.recordId
        };
    }

    // Validate and create Lead
    async handleSubmit() {

        this.successMessage = '';
        this.errorMessage = '';

        const inputs = this.template.querySelectorAll(
            'lightning-input, lightning-combobox, lightning-textarea'
        );

        let isValid = true;

        inputs.forEach(input => {
            if (!input.reportValidity()) {
                isValid = false;
            }
        });

        if (!isValid) {
            return;
        }

        this.isLoading = true;

        const fields = {};

        fields[FIRST_NAME.fieldApiName] = this.formData.firstName;
        fields[LAST_NAME.fieldApiName] = this.formData.lastName;
        fields[EMAIL.fieldApiName] = this.formData.email;
        fields[PHONE.fieldApiName] = this.formData.phone;

        // Standard required Lead fields
        fields[COMPANY.fieldApiName] = 'Individual';
        fields[STATUS.fieldApiName] = 'Open';
        fields[LEAD_SOURCE.fieldApiName] = 'Web';

        // Optional standard field
        if (this.formData.city) {
            fields[CITY.fieldApiName] = this.formData.city;
        }

        // Custom fields
        if (this.formData.project) {
            fields[PROJECT.fieldApiName] = this.formData.project;
        }

        if (this.formData.propertyType) {
            fields[PROPERTY_TYPE.fieldApiName] =
                this.formData.propertyType;
        }

        if (this.formData.budgetRange) {
            fields[BUDGET_RANGE.fieldApiName] =
                this.formData.budgetRange;
        }

        if (this.formData.message) {
            fields[ENQUIRY_MESSAGE.fieldApiName] =
                this.formData.message;
        }

        const recordInput = {
            apiName: LEAD_OBJECT.objectApiName,
            fields: fields
        };

        try {

            const result = await createRecord(recordInput);

            this.successMessage = 'Lead created successfully!';

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Real Estate Lead created successfully.',
                    variant: 'success'
                })
            );

            // Reset form
            this.formData = {};

            inputs.forEach(input => {
                input.value = null;
            });

            // Open created Lead
            this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: {
                    recordId: result.id,
                    objectApiName: 'Lead',
                    actionName: 'view'
                }
            });

        } catch (error) {

            this.errorMessage =
                error.body?.message || 'Unable to create Lead. Please try again.';

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Lead Creation Failed',
                    message: this.errorMessage,
                    variant: 'error'
                })
            );

            console.error('Lead Creation Error:', error);

        } finally {

            this.isLoading = false;

        }

    }
}
