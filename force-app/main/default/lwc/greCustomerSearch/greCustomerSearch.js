import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import searchCustomers from '@salesforce/apex/LeadSearchController.searchCustomers';

export default class GreCustomerSearch extends LightningElement {
    @track mobile = '';
    @track email = '';
    @track searchResults = [];
    @track selectedCustomer = null;
    @track isLoading = false;
    @track searched = false;

    // Output properties for flow
    @api selectedCustomerId;
    @api selectedCustomerType;
    @api selectedCustomerName;
    @api selectedCustomerMobile;
    @api selectedCustomerEmail;
    @api selectedCustomerCompany;
    @api isConvertedLead;
    @api isNewCustomer;

    get hasResults() {
        return this.searchResults && this.searchResults.length > 0;
    }

    get isSearchDisabled() {
        return this.isLoading || !this.mobile;
    }

    handleMobileChange(event) {
        this.mobile = event.target.value;
    }

    handleEmailChange(event) {
        this.email = event.target.value;
    }

    handleSearch() {
        if (!this.mobile) {
            this.showToast('Validation Error', 'Please enter a mobile number to search.', 'error');
            return;
        }

        this.isLoading = true;
        this.searched = true;
        this.searchResults = [];
        this.selectedCustomer = null;
        this.clearOutputs();

        searchCustomers({ mobile: this.mobile, email: this.email })
            .then((results) => {
                this.searchResults = results || [];
                if (this.searchResults.length === 0) {
                    this.showToast('No Results', 'No matching customer found. Click "New Customer" to create a new record.', 'info');
                }
            })
            .catch((error) => {
                console.error('Error searching customers:', error);
                this.showToast('Error', 'Failed to search customers. Please try again.', 'error');
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    handleSelect(event) {
        const button = event.currentTarget;
        this.selectedCustomer = {
            id: button.dataset.id,
            name: button.dataset.name,
            type: button.dataset.type,
            phone: button.dataset.phone,
            email: button.dataset.email,
            company: button.dataset.company,
            accountName: button.dataset.accountname,
            isConverted: button.dataset.isconverted === 'true'
        };

        // Set flow output properties
        this.selectedCustomerId = this.selectedCustomer.id;
        this.selectedCustomerType = this.selectedCustomer.type;
        this.selectedCustomerName = this.selectedCustomer.name;
        this.selectedCustomerMobile = this.selectedCustomer.phone || '';
        this.selectedCustomerEmail = this.selectedCustomer.email || '';
        this.selectedCustomerCompany = this.selectedCustomer.company || this.selectedCustomer.accountName || '';
        this.isConvertedLead = this.selectedCustomer.isConverted;
        this.isNewCustomer = false;

        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Customer Selected',
                message: this.selectedCustomer.name + ' (' + this.selectedCustomer.type + ')',
                variant: 'success',
                mode: 'dismissable'
            })
        );
    }

    handleClear() {
        this.mobile = '';
        this.email = '';
        this.searchResults = [];
        this.selectedCustomer = null;
        this.searched = false;
        this.clearOutputs();
    }

    handleClearSelection() {
        this.selectedCustomer = null;
        this.clearOutputs();
    }

    handleNewCustomer() {
        this.isNewCustomer = true;
        this.selectedCustomerId = '';
        this.selectedCustomerType = '';
        this.selectedCustomerName = '';
        this.selectedCustomerMobile = this.mobile;
        this.selectedCustomerEmail = this.email;
        this.selectedCustomerCompany = '';
        this.isConvertedLead = false;

        this.dispatchEvent(
            new CustomEvent('newcustomer', {
                detail: { mobile: this.mobile, email: this.email },
                bubbles: true,
                composed: true
            })
        );

        this.showToast('New Customer', 'Proceed to create a new customer record.', 'info');
    }

    clearOutputs() {
        this.selectedCustomerId = '';
        this.selectedCustomerType = '';
        this.selectedCustomerName = '';
        this.selectedCustomerMobile = '';
        this.selectedCustomerEmail = '';
        this.selectedCustomerCompany = '';
        this.isConvertedLead = false;
        this.isNewCustomer = false;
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
