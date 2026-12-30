import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class GreSiteVisitSuccess extends NavigationMixin(LightningElement) {
    // ---------- Inputs from save action / flow ----------
    @api customerName;
    @api customerType;
    @api projectName;
    @api siteVisitNumber;
    @api siteVisitId;
    @api leadId;
    @api leadCreated;
    @api opportunityId;
    @api opportunityCreated;
    @api isNewCustomer;

    // ---------- Getters ----------
    get cardTitle() {
        return 'Site Visit Submitted Successfully';
    }

    get cardIcon() {
        return 'utility:success';
    }

    get showLeadInfo() {
        return this.leadCreated && this.leadId;
    }

    get showOpportunityInfo() {
        return this.opportunityCreated && this.opportunityId;
    }

    get showExistingCustomerInfo() {
        return !this.isNewCustomer;
    }

    // ---------- Navigation handlers ----------
    handleNewSiteVisit() {
        this[NavigationMixin.Navigate]({
            type: 'standard__component',
            attributes: {
                componentName: 'c__greProjectSelector'
            },
            state: {}
        });
    }

    handleViewSiteVisit() {
        if (this.siteVisitId) {
            this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: {
                    recordId: this.siteVisitId,
                    objectApiName: 'Site_Visit_Info__c',
                    actionName: 'view'
                }
            });
        }
    }
}
