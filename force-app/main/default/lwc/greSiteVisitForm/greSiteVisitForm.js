import { LightningElement, api, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';
import USER_ID from '@salesforce/user/Id';
import getAvailableProjects from '@salesforce/apex/GREProjectSelector.getAvailableProjects';
import searchCustomers from '@salesforce/apex/LeadSearchController.searchCustomers';
import saveGRESiteVisit from '@salesforce/apex/GRESiteVisitSaveController.saveGRESiteVisit';

export default class GreSiteVisitForm extends NavigationMixin(LightningElement) {
    // ============================================
    // Screen state
    // ============================================
    @track currentScreen = 1; // 1-6

    // ============================================
    // Screen 1 - Select Project
    // ============================================
    @track projects = [];
    @track selectedProjectId = '';
    @track selectedProjectName = '';
    @track isLoadingProjects = true;

    // ============================================
    // Screen 2 - Search Customer
    // ============================================
    @track mobile = '';
    @track email = '';
    @track searchResults = [];
    @track selectedCustomer = null; // { id, name, type, phone, email, company, accountName, isConverted }
    @track isNewCustomer = false;
    @track isSearching = false;
    @track hasSearched = false;

    // ============================================
    // Screen 3 - Customer Information
    // ============================================
    @track customerName = '';
    @track customerMobile = '';
    @track customerEmail = '';
    @track customerCompany = '';
    @track customerOccupation = '';
    @track customerBudget = '';
    @track buyingTimeline = '';
    @track purposeOfPurchase = '';
    @track familySize = '';
    @track maritalStatus = '';
    @track existingProperty = '';

    // ============================================
    // Screen 4 - Site Visit Details
    // ============================================
    @track siteVisitDate = '';
    @track greName = USER_ID;
    @track customerInterestLevel = '';
    @track visitOutcome = '';
    @track visitStatus = 'Scheduled';
    @track customerRemarks = '';

    // ============================================
    // Screen 5 - Review
    // ============================================
    @track isConfirmed = false;
    @track validationErrors = [];

    // ============================================
    // Screen 6 - Success
    // ============================================
    @track siteVisitNumber = '';
    @track siteVisitId = '';
    @track leadId = '';
    @track leadCreated = false;
    @track opportunityId = '';
    @track opportunityCreated = false;

    // ============================================
    // Getters
    // ============================================

    get screenTitle() {
        const titles = {
            1: 'Step 1: Select Project',
            2: 'Step 2: Search Customer',
            3: 'Step 3: Customer Information',
            4: 'Step 4: Site Visit Details',
            5: 'Step 5: Review and Submit',
            6: 'Step 6: Success'
        };
        return titles[this.currentScreen] || 'GRE Site Visit Form';
    }

    get screenIcon() {
        const icons = {
            1: 'standard:location',
            2: 'standard:contact',
            3: 'standard:new_contact',
            4: 'standard:event',
            5: 'standard:check',
            6: 'utility:success'
        };
        return icons[this.currentScreen] || 'standard:record';
    }

    get customerTypeDisplay() {
        if (this.selectedCustomer) {
            return this.selectedCustomer.type;
        }
        if (this.isNewCustomer) {
            return 'New';
        }
        return '';
    }

    get showScreen1() { return this.currentScreen === 1; }
    get showScreen2() { return this.currentScreen === 2; }
    get showScreen3() { return this.currentScreen === 3; }
    get showScreen4() { return this.currentScreen === 4; }
    get showScreen5() { return this.currentScreen === 5; }
    get showScreen6() { return this.currentScreen === 6; }

    get hasSearchResults() {
        return this.searchResults && this.searchResults.length > 0;
    }

    get isExistingCustomer() {
        return this.selectedCustomer && (this.selectedCustomer.type === 'Lead' || this.selectedCustomer.type === 'Contact');
    }

    get showNewCustomerForm() {
        return this.isNewCustomer || (!this.selectedCustomer && this.mobile);
    }

    get showExistingCustomerInfo() {
        return this.isExistingCustomer && !this.isNewCustomer;
    }

    get canProceed() {
        switch (this.currentScreen) {
            case 1: return !!this.selectedProjectId;
            case 2: return !!this.selectedCustomer || this.isNewCustomer;
            case 3: return this.validateScreen3();
            case 4:
    return !!(
        this.selectedProjectId &&
        this.siteVisitDate &&
        this.greName &&
        this.visitStatus &&
        this.customerInterestLevel
    );
            case 5: return this.isConfirmed && this.validationErrors.length === 0;
            case 6: return true;
            default: return false;
        }
    }

    get hasNoProject() {
        return !this.selectedProjectId;
    }

    get isSearchOrNoMobile() {
        return this.isSearching || !this.mobile;
    }

    get noCustomerSelected() {
        return !this.selectedCustomer && !this.isNewCustomer;
    }

    get cannotProceed() {
        return !this.canProceed;
    }

    get submitDisabled() {
        return !this.isConfirmed || this.validationErrors.length > 0;
    }

    // Picklist options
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
        return ['1', '2', '3', '4', '5+'].map(v => ({ label: v, value: v }));
    }

    get maritalStatusOptions() {
        return ['Single', 'Married', 'Divorced', 'Widowed'].map(v => ({ label: v, value: v }));
    }

    get existingPropertyOptions() {
        return ['Yes', 'No'].map(v => ({ label: v, value: v }));
    }

    // ============================================
    // Lifecycle
    // ============================================

    connectedCallback() {
        this.greName = USER_ID;
        this.visitStatus = 'Scheduled';
    }

    @wire(getAvailableProjects)
    wiredProjects({ error, data }) {
        this.isLoadingProjects = false;
        if (data) {
            this.projects = data.map(p => ({
                ...p,
                label: p.Name + (p.City__c ? ' - ' + p.City__c : ''),
                isSelected: false
            }));
        } else if (error) {
            console.error('Error loading projects:', error);
            this.showToast('Error', 'Failed to load projects.', 'error');
        }
    }

    // ============================================
    // Navigation
    // ============================================

nextScreen() {
        this.validationErrors = [];

        if (!this.canProceed) {
            this.validateCurrentScreen();
            return;
        }

        if (this.currentScreen < 6) {
            this.currentScreen++;
        }
    }

    prevScreen() {
        if (this.currentScreen > 1) {
            this.currentScreen--;
            this.validationErrors = [];
        }
    }

    validateCurrentScreen() {
        // eslint-disable-next-line default-case
        switch (this.currentScreen) {
            case 1:
                if (!this.selectedProjectId) {
                    this.showToast('Validation Error', 'Please select a project.', 'error');
                }
                break;
            case 2:
                if (!this.selectedCustomer && !this.isNewCustomer) {
                    this.showToast('Validation Error', 'Please select a customer or choose New Customer.', 'error');
                }
                break;
            case 3:
                this.validateScreen3();
                break;
            case 4:
                this.validateScreen4();
                break;
            case 5:
                if (!this.isConfirmed) {
                    this.showToast('Confirmation Required', 'Please confirm the information is correct.', 'error');
                }
                break;
        }
    }

    // ============================================
    // Screen 1 - Project Selection
    // ============================================

    handleProjectSelect(event) {
        const projectId = event.target.dataset.id;
        const projectName = event.target.dataset.name;
        this.selectedProjectId = projectId;
        this.selectedProjectName = projectName;

        // Update selection state
        this.projects = this.projects.map(p => ({
            ...p,
            isSelected: p.Id === projectId
        }));
    }

    // ============================================
    // Screen 2 - Customer Search
    // ============================================

    handleMobileChange(event) {
        this.mobile = event.target.value;
    }

    handleEmailChange(event) {
        this.email = event.target.value;
    }

    async handleSearchCustomers() {
        if (!this.mobile) {
            this.showToast('Validation Error', 'Please enter a mobile number.', 'error');
            return;
        }

        this.isSearching = true;
        this.hasSearched = true;
        this.searchResults = [];
        this.selectedCustomer = null;

        try {
            const results = await searchCustomers({ mobile: this.mobile, email: this.email || null });
            this.searchResults = results || [];

            if (this.searchResults.length === 0) {
                this.showToast('No Results', 'No matching customer found. Click "New Customer" to create.', 'info');
            }
        } catch (error) {
            console.error('Error searching customers:', error);
            this.showToast('Error', 'Failed to search customers.', 'error');
        } finally {
            this.isSearching = false;
        }
    }

    handleSelectCustomer(event) {
        const resultId = event.target.dataset.id;
        const result = this.searchResults.find(r => r.id === resultId);

        if (!result) return;

        this.selectedCustomer = {
            id: result.id,
            name: result.name,
            type: result.type,
            phone: result.phone || '',
            email: result.email || '',
            company: result.company || result.accountName || '',
            accountName: result.accountName || '',
            isConverted: result.isConverted || false
        };

        // Pre-fill customer info fields
        this.customerName = result.name;
        this.customerMobile = result.phone || '';
        this.customerEmail = result.email || '';
        this.customerCompany = result.company || result.accountName || '';
        this.isNewCustomer = false;

        this.showToast('Customer Selected', result.name + ' (' + result.type + ')', 'success');
    }

    handleNewCustomer() {
        this.isNewCustomer = true;
        this.selectedCustomer = null;
        this.customerName = '';
        this.customerMobile = this.mobile;
        this.customerEmail = this.email;
        this.customerCompany = '';

        this.showToast('New Customer', 'Please enter customer details.', 'info');
        this.nextScreen(); // Move to the next screen automatically
    }

    handleClearSearch() {
        this.mobile = '';
        this.email = '';
        this.searchResults = [];
        this.selectedCustomer = null;
        this.isNewCustomer = false;
        this.hasSearched = false;
        this.customerName = '';
        this.customerMobile = '';
        this.customerEmail = '';
        this.customerCompany = '';
    }

    // ============================================
    // Screen 3 - Customer Information
    // ============================================

    handleNameChange(event) {
        this.customerName = event.target.value;
    }

    handleMobileChangeScreen3(event) {
        this.customerMobile = event.target.value;
    }

    handleEmailChangeScreen3(event) {
        this.customerEmail = event.target.value;
    }

    handleCompanyChange(event) {
        this.customerCompany = event.target.value;
    }

    handleOccupationChange(event) {
        this.customerOccupation = event.target.value;
    }

    handleBudgetChange(event) {
        this.customerBudget = event.target.value;
    }

    handleBuyingTimelineChange(event) {
        this.buyingTimeline = event.target.value;
    }

    handlePurposeOfPurchaseChange(event) {
        this.purposeOfPurchase = event.target.value;
    }

    handleFamilySizeChange(event) {
        this.familySize = event.target.value;
    }

    handleMaritalStatusChange(event) {
        this.maritalStatus = event.target.value;
    }

    handleExistingPropertyChange(event) {
        this.existingProperty = event.target.value;
    }

    validateScreen3() {
        this.validationErrors = [];

        // Validate Name/Mobile only for new customers
        if (this.showNewCustomerForm) {
            if (!this.customerName) {
                this.validationErrors.push('Customer Name is required.');
            }
            if (!this.customerMobile) {
                this.validationErrors.push('Mobile Number is required.');
            }
            if (this.customerEmail && !this.isValidEmail(this.customerEmail)) {
                this.validationErrors.push('Please enter a valid email address.');
            }
        }

        if (this.validationErrors.length > 0) {
            this.showToast('Validation Error', this.validationErrors.join(' '), 'error');
            return false;
        }
        return true;
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // ============================================
    // Screen 4 - Site Visit Details
    // ============================================

    handleSiteVisitDateChange(event) {
        this.siteVisitDate = event.target.value;
    }

    handleGRENameChange(event) {
        this.greName = event.target.value;
    }

    handleInterestLevelChange(event) {
        this.customerInterestLevel = event.target.value;
    }

    handleVisitOutcomeChange(event) {
        this.visitOutcome = event.target.value;
    }

    handleVisitStatusChange(event) {
        this.visitStatus = event.target.value;
    }

    handleRemarksChange(event) {
        this.customerRemarks = event.target.value;
    }

    validateScreen4() {
        this.validationErrors = [];

        if (!this.selectedProjectId) {
            this.validationErrors.push('Project is required.');
        }
        if (!this.siteVisitDate) {
            this.validationErrors.push('Site Visit Date is required.');
        }
        if (!this.greName) {
            this.validationErrors.push('GRE Name is required.');
        }
        if (!this.visitStatus) {
            this.validationErrors.push('Visit Status is required.');
        }
        if (!this.customerInterestLevel) {
            this.validationErrors.push('Customer Interest Level is required.');
        }

        if (this.validationErrors.length > 0) {
            this.showToast('Validation Error', this.validationErrors.join(' '), 'error');
            return false;
        }
        return true;
    }

    // ============================================
    // Screen 5 - Review
    // ============================================

    handleConfirmChange(event) {
        this.isConfirmed = event.target.checked;
    }

    handleSubmit() {
        this.validationErrors = [];

        if (!this.customerName) {
            this.validationErrors.push('Customer Name is missing.');
        }
        if (!this.customerMobile) {
            this.validationErrors.push('Mobile Number is missing.');
        }
        if (!this.selectedProjectId) {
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
            return;
        }

        if (!this.isConfirmed) {
            this.showToast('Confirmation Required', 'Please confirm the information is correct.', 'error');
            return;
        }

        this.saveRecords();
    }

    // ============================================
    // Save - Call Apex Controller
    // ============================================

    async saveRecords() {
        const isNewCustomer = this.isNewCustomer || (!this.selectedCustomer && this.mobile);

        const request = {
            customerId: this.selectedCustomer ? this.selectedCustomer.id : null,
            customerType: this.selectedCustomer ? this.selectedCustomer.type : (isNewCustomer ? 'New' : ''),
            customerName: this.customerName,
            customerMobile: this.customerMobile,
            customerEmail: this.customerEmail,
            customerCompany: this.customerCompany,
            isNewCustomer: isNewCustomer,
            selectedProjectId: this.selectedProjectId,
            siteVisitDate: this.siteVisitDate,
            greName: this.greName,
            customerInterestLevel: this.customerInterestLevel,
            visitOutcome: this.visitOutcome,
            visitStatus: this.visitStatus,
            customerRemarks: this.customerRemarks,
            customerBudget: this.customerBudget,
            buyingTimeline: this.buyingTimeline,
            purposeOfPurchase: this.purposeOfPurchase,
            familySize: this.familySize,
            maritalStatus: this.maritalStatus,
            existingProperty: this.existingProperty,
            customerOccupation: this.customerOccupation
        };

        try {
            const responses = await saveGRESiteVisit({ requests: [request] });
            const response = responses[0];

            if (response.success) {
                this.siteVisitNumber = response.siteVisitNumber;
                this.siteVisitId = response.siteVisitId;
                this.leadId = response.leadId;
                this.leadCreated = response.leadCreated;
                this.opportunityId = response.opportunityId;
                this.opportunityCreated = response.opportunityCreated;

                this.currentScreen = 6;
                this.showToast('Success', 'Site visit submitted successfully.', 'success');
            } else {
                this.showToast('Error', response.errorMessage || 'Failed to save.', 'error');
            }
        } catch (error) {
            console.error('Error saving:', error);
            this.showToast('Error', 'Failed to save site visit.', 'error');
        }
    }

    // ============================================
    // Screen 6 - Success - Reset
    // ============================================

    handleNewSiteVisit() {
        this.resetForm();
        this.currentScreen = 1;
    }

    resetForm() {
        this.selectedProjectId = '';
        this.selectedProjectName = '';
        this.mobile = '';
        this.email = '';
        this.searchResults = [];
        this.selectedCustomer = null;
        this.isNewCustomer = false;
        this.hasSearched = false;
        this.customerName = '';
        this.customerMobile = '';
        this.customerEmail = '';
        this.customerCompany = '';
        this.customerOccupation = '';
        this.customerBudget = '';
        this.buyingTimeline = '';
        this.purposeOfPurchase = '';
        this.familySize = '';
        this.maritalStatus = '';
        this.existingProperty = '';
        this.siteVisitDate = '';
        this.greName = USER_ID;
        this.customerInterestLevel = '';
        this.visitOutcome = '';
        this.visitStatus = 'Scheduled';
        this.customerRemarks = '';
        this.isConfirmed = false;
        this.validationErrors = [];
        this.siteVisitNumber = '';
        this.siteVisitId = '';
        this.leadId = '';
        this.leadCreated = false;
        this.opportunityId = '';
        this.opportunityCreated = false;
    }

    // ============================================
    // Utilities
    // ============================================

    formatValue(value) {
        return value || '—';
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
