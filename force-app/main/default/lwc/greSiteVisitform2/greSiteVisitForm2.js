import { LightningElement, track } from "lwc";
import { ShowToastEvent } from "lightning/platformShowToastEvent";
import getAvailableProjects from "@salesforce/apex/GREProjectSelector.getAvailableProjects";
import searchCustomers from "@salesforce/apex/LeadSearchController.searchCustomers";

export default class GreSiteVisitForm2 extends LightningElement {
  @track projects = [];
  @track filteredProjects = [];
  @track selectedProjectIds = [];
  @track currentStep = "1";
  @track mobileNumber = "";
  @track customerResults = [];
  @track isLoading = false;
  @track showResults = false;
  @track noCustomerFound = false;
  @track selectedCustomer = null;

  // STEP 3: Personal Details
  customerName = "";
  personalMobile = "";
  emailAddress = "";
  alternateContactNumber = "";
  customerOccupation = "";
  companyName = "";
  maritalStatus = "";
  familySize = "";
  preferredLanguage = "";
  preferredContactMethod = "";

  occupationOptions = [
    { label: "Business", value: "Business" },
    { label: "Government Employee", value: "Government Employee" },
    { label: "Other", value: "Other" },
    { label: "Retired", value: "Retired" },
    { label: "Salaried", value: "Salaried" },
    { label: "Self Employed", value: "Self Employed" }
  ];

  maritalStatusOptions = [
    { label: "Single", value: "Single" },
    { label: "Married", value: "Married" },
    { label: "Other", value: "Other" }
  ];

  preferredLanguageOptions = [
    { label: "English", value: "English" },
    { label: "Hindi", value: "Hindi" },
    { label: "Marathi", value: "Marathi" },
    { label: "Other", value: "Other" }
  ];

  preferredContactMethodOptions = [
    { label: "Call", value: "Call" },
    { label: "Email", value: "Email" },
    { label: "SMS", value: "SMS" },
    { label: "WhatsApp", value: "WhatsApp" }
  ];

  //step 4: Requirements

  propertyType = "";
  purposeOfPurchase = "";
  preferredConfiguration = "";
  preferredLocation = "";
  minimumCarpetArea = "";
  maximumCarpetArea = "";
  preferredFloor = "";
  preferredFacing = "";
  preferredAmenities = "";

  //budget and timeline
  budget;
  budgetFlexibility = "";
  buyingTimeline = "";
  furnishingPreference = "";
  possessionPreference = "";

  //Financial Details
  loanRequired = false;
  fundingType = "";
  preferredBank = "";
  loanApprovalStatus = "";
  expectedMonthlyEmi = "";
  downPaymentReadiness = "";
  parkingRequired = false;
  numberOfParkingSpaces = "";

  propertyTypeOptions = [
    { label: "Commercial", value: "Commercial" },
    { label: "Plot", value: "Plot" },
    { label: "Residential", value: "Residential" }
  ];

  purposeOptions = [
    { label: "Investment", value: "Investment" },
    {
      label: "Rental Income",
      value: "Self Use"
    },
    {
      label: "Self Use",
      value: "Self Use"
    }
  ];

  configurationOptions = [
    { label: "1 BHK", value: "1 BHK" },
    { label: "2 BHK", value: "2 BHK" },
    { label: "3 BHK", value: "3 BHK" },
    { label: "4 BHK", value: "4 BHK" },
    { label: "5 BHK", value: "5 BHK" },
    { label: "Other", value: "Other" },
    { label: "Studio", value: "Studio" }
  ];

  preferredFloorOptions = [
    { label: "Ground", value: "Ground" },
    { label: "High Floor", value: "High Floor" },
    { label: "Low Floor", value: "Low Floor" },
    { label: "Mid Floor", value: "Mid Floor" },
    { label: "No Preference", value: "No Preference" },
    { label: "Top Floor", value: "Top Floor" }
  ];

  preferredFacingOptions = [
    { label: "East", value: "East" },
    { label: "North", value: "North" },
    { label: "North-East", value: "North-East" },
    { label: "North-West", value: "North-West" },
    { label: "No Preference", value: "No Preference" },
    { label: "South", value: "South" },
    { label: "South-East", value: "South-East" },
    { label: "South-West", value: "South-West" },
    { label: "West", value: "West" }
  ];

  budgetFlexibilityOptions = [
    { label: "Fixed", value: "Fixed" },
    { label: "Highly Flexible", value: "Highly Flexible" },
    { label: "Slightly Flexible", value: "Slightly Flexible" }
  ];
  buyingTimelineOptions = [
    { label: "Immediately", value: "Immediately" },
    { label: "Not Decided", value: "Not Decided" },
    { label: "Within 1 Year", value: "Within 1 Year" },
    { label: "Within 3 Months", value: "Within 3 Months" },
    { label: "Within 6 Months", value: "Within 6 Months" }
  ];
  furnishingOptions = [
    { label: "Fully Furnished", value: "Fully Furnished" },
    { label: "Semi-Furnished", value: "Semi-Furnished" },
    { label: "Unfurnished", value: "Unfurnished" }
  ];
  possessionOptions = [
    { label: "Flexible", value: "Flexible" },
    { label: "Ready to Move", value: "Ready to Move" },
    { label: "Within 1 Year", value: "Within 1 Year" },
    { label: "Within 2 Years", value: "Within 2 Years" },
    { label: "Within 6 Months", value: "Within 6 Months" }
  ];

  fundingTypeOptions = [
    { label: "Home Loan", value: "Home Loan" },
    { label: "Self Funding", value: "Self Funding" },
    { label: "Combination", value: "Combination" }
  ];

  loanApprovalOptions = [
    { label: "Applied", value: "Applied" },
    { label: "Approved", value: "Approved" },
    { label: "Not Applied", value: "Not Applied" },
    { label: "Not Required", value: "Not Required" },
    { label: "Rejected", value: "Rejected" },
    { label: "Under Process", value: "Under Process" }
  ];

  downPaymentOptions = [
    { label: "Not Decided", value: "Not Decided" },
    { label: "Not Ready", value: "Not Ready" },
    { label: "Partially Ready", value: "Partially Ready" },
    { label: "Ready", value: "Ready" }
  ];

  // Visit Feedback

  customerInterestLevel = "";
  customerPriority = "";
  customerRemarks = "";
  amenitiesShown = "";
  unitsShown = "";
  towerVisited = "";

  sampleFlatVisited = false;
  floorPlanShared = false;
  brochureShared = false;
  priceSheetShared = false;
  reraDetailsShared = false;
  constructionStatusExplained = false;

  mostLikedFeature = "";
  leastLikedFeature = "";
  customerObjections = "";

  // Follow-up Details

  followUpRequired = false;
  nextFollowUpDate = "";
  nextAction = "";

  customerPriorityOptions = [
    { label: "High", value: "High" },
    { label: "Medium", value: "Medium" },
    { label: "Low", value: "Low" }
  ];

  interestLevelOptions = [
    { label: "Hot", value: "Hot" },
    { label: "Warm", value: "Warm" },
    { label: "Cold", value: "Cold" }
  ];
  // Runs when the component loads
  connectedCallback() {
    this.fetchProjects();
  }

  get showProjectStep() {
    return this.currentStep === "1";
  }

  get showCustomerStep() {
    return this.currentStep === "2";
  }

  get isNextDisabled() {
    return this.selectedProjectIds.length === 0;
  }

  get isCustomerNextDisabled() {
    return !this.selectedCustomer;
  }

  get isSearchDisabled() {
    return !this.mobileNumber;
  }

  get showPersonalDetailsStep() {
    return this.currentStep === "3";
  }

  get showRequirementsStep() {
    return this.currentStep === "4";
  }

  get showGreFeedbackStep() {
    return this.currentStep === "5";
  }

  get showReviewStep() {
    return this.currentStep === "6";
  }

  handlePrevious() {
    this.currentStep = String(Number(this.currentStep) - 1);
  }
  async fetchProjects() {
    try {
      this.projects = await getAvailableProjects();
      console.log("Projects Fetched:", this.projects);

      this.filteredProjects = this.projects.map((project) => {
        return {
          ...project,
          isSelected: false,
          cardClass: "project-card"
        };
      });
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  async handleProjectSelect(event) {
    try {
      const selectedProjectId = event.currentTarget.dataset.id;
      this.filteredProjects = this.filteredProjects.map((project) => {
        if (project.Id === selectedProjectId) {
          return {
            ...project,
            isSelected: !project.isSelected,
            cardClass: project.isSelected
              ? "project-card"
              : "project-card selected"
          };
        }
        return project;
      });
      this.selectedProjectIds = this.filteredProjects
        .filter((project) => project.isSelected)
        .map((project) => project.Id);

      console.log("Selected Projects:", this.selectedProjectIds);
    } catch (error) {
      console.error("Error selecting project:", error);
    }
  }

  // async handleNext(){
  //     try{
  //         if(this.selectedProjectIds.length === 0){
  //             alert('Please select at least one project before proceeding.');
  //             return;
  //         }
  //         // Proceed to the next step with the selected projects
  //         console.log('Proceeding with selected projects:', this.selectedProjectIds);
  //         // You can add your logic here to navigate to the next step or perform any action with the selected projects.
  //     }catch(error){
  //         console.error('Error in handleNext:', error);
  //     }
  // }

  handleNext() {
    if (this.selectedProjectIds.length === 0) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: "Warning",
          message: "Please select at least one project before proceeding.",
          variant: "warning"
        })
      );
      return;
    }

    this.currentStep = String(Number(this.currentStep) + 1);

    console.log("Proceeding with selected projects:", this.selectedProjectIds);
  }

  async handleMobileChange(event) {
    try {
      this.mobileNumber = event.target.value;
      console.log("Mobile Number:", this.mobileNumber);
    } catch (error) {
      console.error("Error handling mobile change:", error);
    }
  }

  async handleCustomerSearch() {
    try {
      this.isLoading = true;
      const results = await searchCustomers({
        mobile: this.mobileNumber,
        email: null
      });
      this.customerResults = results.map((customer) => ({
        ...customer,
        isSelected: false,
        cardClass: "customer-card"
      }));
      console.log("Customer Results:", this.customerResults);
      this.noCustomerFound = this.customerResults.length === 0;
      this.showResults = true;
    } catch (error) {
      console.error("Error handling customer search:", error);
    } finally {
      this.isLoading = false;
    }
  }

  handleCustomerSelect(event) {
    try {
      const selectedCustomerId = event.currentTarget.dataset.id;
      this.customerResults = this.customerResults.map((customer) => {
        if (customer.id === selectedCustomerId) {
          return {
            ...customer,
            isSelected: !customer.isSelected,
            cardClass: customer.isSelected
              ? "customer-card selected"
              : "customer-card"
          };
        }
        return {
          ...customer,
          isSelected: false,
          cardClass: "customer-card"
        };
      });

      this.selectedCustomer = this.customerResults.find(
        (customer) => customer.isSelected
      );

      if (this.selectedCustomer) {
        this.customerName = this.selectedCustomer.name || "";
        this.personalMobile = this.selectedCustomer.phone || this.mobileNumber;
        this.emailAddress = this.selectedCustomer.email || "";
        this.companyName = this.selectedCustomer.company || "";
      } else {
        // Customer deselected: Clear previous information
        this.customerName = "";
        this.personalMobile = this.mobileNumber;
        this.emailAddress = "";
        this.companyName = "";
      }
      console.log("Selected Customer:", JSON.stringify(this.selectedCustomer));
    } catch (error) {
      console.error("Error selecting customer:", error);
    }
  }

  handleCustomerNext() {
    if (!this.selectedCustomer) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: "Warning",
          message: "Please select a customer before proceeding.",
          variant: "warning"
        })
      );
      return;
    }

    this.currentStep = String(Number(this.currentStep) + 1);
    console.log("Proceeding with selected customer:", this.selectedCustomer);
  }

  // step 3: Personal Details

  handleNewCustomer() {
    this.selectedCustomer = null;

    this.customerName = "";
    this.personalMobile = this.mobileNumber;
    this.emailAddress = "";
    this.alternateContactNumber = "";
    this.customerOccupation = "";
    this.companyName = "";
    this.maritalStatus = "";
    this.familySize = "";
    this.preferredLanguage = "";
    this.preferredContactMethod = "";

    this.currentStep = "3";
  }

  handleCustomerNameChange(event) {
    this.customerName = event.target.value;
  }

  handlePersonalMobileChange(event) {
    this.personalMobile = event.target.value;
  }

  handleEmailChange(event) {
    this.emailAddress = event.target.value;
  }

  handleAlternateContactChange(event) {
    this.alternateContactNumber = event.target.value;
  }

  handleOccupationChange(event) {
    this.customerOccupation = event.target.value;
  }

  handleCompanyNameChange(event) {
    this.companyName = event.target.value;
  }

  handleMaritalStatusChange(event) {
    this.maritalStatus = event.target.value;
  }

  handleFamilySizeChange(event) {
    this.familySize = event.target.value;
  }

  handlePreferredLanguageChange(event) {
    this.preferredLanguage = event.target.value;
  }

  handlePreferredContactMethodChange(event) {
    this.preferredContactMethod = event.target.value;
  }

  handlePersonalDetailsNext() {
    const inputs = this.template.querySelectorAll(
      "lightning-input, lightning-combobox"
    );

    const allValid = [...inputs].reduce((valid, input) => {
      input.reportValidity();
      return input.checkValidity() && valid;
    }, true);

    if (!allValid) {
      return;
    }

    this.currentStep = "4";
  }

  //step:4 Requirements

  handlePropertyTypeChange(event) {
    this.propertyType = event.target.value;
  }

  handlePurposeChange(event) {
    this.purposeOfPurchase = event.target.value;
  }

  handleConfigurationChange(event) {
    this.preferredConfiguration = event.target.value;
  }
  handlePreferredLocationChange(event) {
    this.preferredLocation = event.target.value;
  }
  handleMinimumAreaChange(event) {
    this.minimumCarpetArea = event.target.value;
  }
  handleMaximumAreaChange(event) {
    this.maximumCarpetArea = event.target.value;
  }
  handlePreferredFloorChange(event) {
    this.preferredFloor = event.target.value;
  }
  handlePreferredFacingChange(event) {
    this.preferredFacing = event.target.value;
  }
  handlePreferredAmenitiesChange(event) {
    this.preferredAmenities = event.target.value;
  }
  handleBudgetChange(event) {
    this.budget = event.target.value;
  }
  handleBudgetFlexibilityChange(event) {
    this.budgetFlexibility = event.target.value;
  }
  handleBuyingTimelineChange(event) {
    this.buyingTimeline = event.target.value;
  }
  handleFurnishingChange(event) {
    this.furnishingPreference = event.target.value;
  }
  handlePossessionChange(event) {
    this.possessionPreference = event.target.value;
  }

  // Financial Details Handlers

  handleLoanRequiredChange(event) {
    this.loanRequired = event.target.checked;
  }

  handleFundingTypeChange(event) {
    this.fundingType = event.target.value;
  }

  handlePreferredBankChange(event) {
    this.preferredBank = event.target.value;
  }

  handleLoanApprovalChange(event) {
    this.loanApprovalStatus = event.target.value;
  }

  handleEmiChange(event) {
    this.expectedMonthlyEmi = event.target.value;
  }

  handleDownPaymentChange(event) {
    this.downPaymentReadiness = event.target.value;
  }

  handleParkingChange(event) {
    this.parkingRequired = event.target.checked;
  }

  handleParkingSpacesChange(event) {
    this.numberOfParkingSpaces = event.target.value;
  }

  handleRequirementNext() {
    const inputs = this.template.querySelectorAll(
      "lightning-input, lightning-combobox, lightning-textarea"
    );

    const allValid = [...inputs].reduce((valid, input) => {
      input.reportValidity();
      return input.checkValidity() && valid;
    }, true);

    if (!allValid) {
      return;
    }

    this.currentStep = "5";
  }

  //step 5:

  handleInterestLevelChange(event) {
    this.customerInterestLevel = event.target.value;
  }

  handleCustomerPriorityChange(event) {
    this.customerPriority = event.target.value;
  }

  handleCustomerRemarksChange(event) {
    this.customerRemarks = event.target.value;
  }

  handleAmenitiesShownChange(event) {
    this.amenitiesShown = event.target.value;
  }

  handleUnitsShownChange(event) {
    this.unitsShown = event.target.value;
  }

  handleTowerVisitedChange(event) {
    this.towerVisited = event.target.value;
  }

  handleSampleFlatVisitedChange(event) {
    this.sampleFlatVisited = event.target.checked;
  }

  handleFloorPlanSharedChange(event) {
    this.floorPlanShared = event.target.checked;
  }

  handleBrochureSharedChange(event) {
    this.brochureShared = event.target.checked;
  }

  handlePriceSheetSharedChange(event) {
    this.priceSheetShared = event.target.checked;
  }

  handleReraDetailsSharedChange(event) {
    this.reraDetailsShared = event.target.checked;
  }

  handleConstructionStatusChange(event) {
    this.constructionStatusExplained = event.target.checked;
  }

  handleMostLikedFeatureChange(event) {
    this.mostLikedFeature = event.target.value;
  }

  handleLeastLikedFeatureChange(event) {
    this.leastLikedFeature = event.target.value;
  }

  handleCustomerObjectionsChange(event) {
    this.customerObjections = event.target.value;
  }

  handleGreFeedbackNext() {
    const inputs = this.template.querySelectorAll(
      "lightning-input, lightning-combobox, lightning-textarea"
    );

    const allValid = [...inputs].reduce((valid, input) => {
      input.reportValidity();
      return input.checkValidity() && valid;
    }, true);

    if (!allValid) {
      return;
    }

    this.currentStep = "6";
  }

  handleFollowUpRequiredChange(event) {
    this.followUpRequired = event.target.checked;
  }

  handleNextFollowUpDateChange(event) {
    this.nextFollowUpDate = event.target.value;
  }

  handleNextActionChange(event) {
    this.nextAction = event.target.value;
  }

  // STEP 6: REVIEW GETTERS

  // Common method to display empty values and checkbox values properly
  formatReviewValue(value) {
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    if (value === undefined || value === null || value === "") {
      return "Not provided";
    }

    return String(value);
  }

  // Selected Project Names
  get reviewSelectedProjects() {
    return (
      this.filteredProjects
        .filter((project) => project.isSelected)
        .map((project) => project.Name)
        .join(", ") || "No project selected"
    );
  }

  // Existing / New Customer Information
  get reviewCustomerType() {
    return this.selectedCustomer
      ? "Existing Customer"
      : "New Customer Registration";
  }

  get reviewCustomerRecordType() {
    return this.selectedCustomer?.type || "New Customer";
  }

  get reviewCustomerAccount() {
    return this.selectedCustomer?.accountName || "Not available";
  }

  // Complete Review Data
  get reviewSections() {
    return [
      {
        title: "Project Selection",
        rows: [
          {
            label: "Selected Projects",
            value: this.reviewSelectedProjects
          },
          {
            label: "Total Projects Selected",
            value: this.selectedProjectIds.length
          }
        ]
      },

      {
        title: "Customer Search",
        rows: [
          {
            label: "Customer Type",
            value: this.reviewCustomerType
          },
          {
            label: "Search Mobile Number",
            value: this.mobileNumber
          },
          {
            label: "Record Type",
            value: this.reviewCustomerRecordType
          },
          {
            label: "Existing Account",
            value: this.reviewCustomerAccount
          }
        ]
      },

      {
        title: "Personal Details",
        rows: [
          { label: "Customer Name", value: this.customerName },
          { label: "Mobile Number", value: this.personalMobile },
          { label: "Email Address", value: this.emailAddress },
          {
            label: "Alternate Contact Number",
            value: this.alternateContactNumber
          },
          { label: "Occupation", value: this.customerOccupation },
          { label: "Company Name", value: this.companyName },
          { label: "Marital Status", value: this.maritalStatus },
          { label: "Family Size", value: this.familySize },
          { label: "Preferred Language", value: this.preferredLanguage },
          {
            label: "Preferred Contact Method",
            value: this.preferredContactMethod
          }
        ]
      },

      {
        title: "Property Preferences",
        rows: [
          { label: "Property Type", value: this.propertyType },
          { label: "Purpose of Purchase", value: this.purposeOfPurchase },
          {
            label: "Preferred Configuration",
            value: this.preferredConfiguration
          },
          { label: "Preferred Location", value: this.preferredLocation },
          { label: "Minimum Carpet Area", value: this.minimumCarpetArea },
          { label: "Maximum Carpet Area", value: this.maximumCarpetArea },
          { label: "Preferred Floor", value: this.preferredFloor },
          { label: "Preferred Facing", value: this.preferredFacing },
          { label: "Preferred Amenities", value: this.preferredAmenities }
        ]
      },

      {
        title: "Budget & Buying Timeline",
        rows: [
          { label: "Budget", value: this.budget },
          { label: "Budget Flexibility", value: this.budgetFlexibility },
          { label: "Buying Timeline", value: this.buyingTimeline },
          { label: "Furnishing Preference", value: this.furnishingPreference },
          { label: "Possession Preference", value: this.possessionPreference }
        ]
      },

      {
        title: "Financial Details",
        rows: [
          { label: "Loan Required", value: this.loanRequired },
          { label: "Funding Type", value: this.fundingType },
          { label: "Preferred Bank", value: this.preferredBank },
          { label: "Loan Approval Status", value: this.loanApprovalStatus },
          { label: "Expected Monthly EMI", value: this.expectedMonthlyEmi },
          { label: "Down Payment Readiness", value: this.downPaymentReadiness },
          { label: "Parking Required", value: this.parkingRequired },
          {
            label: "Number of Parking Spaces",
            value: this.numberOfParkingSpaces
          }
        ]
      },

      {
        title: "Visit Feedback",
        rows: [
          {
            label: "Customer Interest Level",
            value: this.customerInterestLevel
          },
          { label: "Customer Priority", value: this.customerPriority },
          { label: "Customer Remarks", value: this.customerRemarks },
          { label: "Amenities Shown", value: this.amenitiesShown },
          { label: "Units Shown", value: this.unitsShown },
          { label: "Tower Visited", value: this.towerVisited },
          { label: "Sample Flat Visited", value: this.sampleFlatVisited },
          { label: "Floor Plan Shared", value: this.floorPlanShared },
          { label: "Brochure Shared", value: this.brochureShared },
          { label: "Price Sheet Shared", value: this.priceSheetShared },
          { label: "RERA Details Shared", value: this.reraDetailsShared },
          {
            label: "Construction Status Explained",
            value: this.constructionStatusExplained
          },
          { label: "Most Liked Feature", value: this.mostLikedFeature },
          { label: "Least Liked Feature", value: this.leastLikedFeature },
          { label: "Customer Objections", value: this.customerObjections }
        ]
      },

      {
        title: "Follow-up Details",
        rows: [
          { label: "Follow-up Required", value: this.followUpRequired },
          { label: "Next Follow-up Date", value: this.nextFollowUpDate },
          { label: "Next Action", value: this.nextAction }
        ]
      }
    ].map((section) => ({
      ...section,
      rows: section.rows.map((row) => ({
        ...row,
        value: this.formatReviewValue(row.value)
      }))
    }));
  }

  async handleSubmit(event) {
    event.preventDefault();

    try {
      this.isLoading = true;

      // STEP 1: Prepare complete Site Visit data
      const siteVisitData = {
        // Project Selection
        selectedProjectIds: this.selectedProjectIds,

        // Customer Search
        customerId: this.selectedCustomer?.id || null,
        customerType: this.selectedCustomer ? "Existing" : "New",
        searchMobile: this.mobileNumber,

        // Personal Details
        customerName: this.customerName,
        personalMobile: this.personalMobile,
        emailAddress: this.emailAddress,
        alternateContactNumber: this.alternateContactNumber,
        customerOccupation: this.customerOccupation,
        companyName: this.companyName,
        maritalStatus: this.maritalStatus,
        familySize: this.familySize,
        preferredLanguage: this.preferredLanguage,
        preferredContactMethod: this.preferredContactMethod,

        // Property Preferences
        propertyType: this.propertyType,
        purposeOfPurchase: this.purposeOfPurchase,
        preferredConfiguration: this.preferredConfiguration,
        preferredLocation: this.preferredLocation,
        minimumCarpetArea: this.minimumCarpetArea,
        maximumCarpetArea: this.maximumCarpetArea,
        preferredFloor: this.preferredFloor,
        preferredFacing: this.preferredFacing,
        preferredAmenities: this.preferredAmenities,

        // Budget & Timeline
        budget: this.budget,
        budgetFlexibility: this.budgetFlexibility,
        buyingTimeline: this.buyingTimeline,
        furnishingPreference: this.furnishingPreference,
        possessionPreference: this.possessionPreference,

        // Financial Details
        loanRequired: this.loanRequired,
        fundingType: this.fundingType,
        preferredBank: this.preferredBank,
        loanApprovalStatus: this.loanApprovalStatus,
        expectedMonthlyEmi: this.expectedMonthlyEmi,
        downPaymentReadiness: this.downPaymentReadiness,
        parkingRequired: this.parkingRequired,
        numberOfParkingSpaces: this.numberOfParkingSpaces,

        // Visit Feedback
        customerInterestLevel: this.customerInterestLevel,
        customerPriority: this.customerPriority,
        customerRemarks: this.customerRemarks,
        amenitiesShown: this.amenitiesShown,
        unitsShown: this.unitsShown,
        towerVisited: this.towerVisited,

        sampleFlatVisited: this.sampleFlatVisited,
        floorPlanShared: this.floorPlanShared,
        brochureShared: this.brochureShared,
        priceSheetShared: this.priceSheetShared,
        reraDetailsShared: this.reraDetailsShared,
        constructionStatusExplained: this.constructionStatusExplained,

        mostLikedFeature: this.mostLikedFeature,
        leastLikedFeature: this.leastLikedFeature,
        customerObjections: this.customerObjections,

        // Follow-up Details
        followUpRequired: this.followUpRequired,
        nextFollowUpDate: this.nextFollowUpDate,
        nextAction: this.nextAction
      };

      // STEP 2: Check complete payload
      console.log(
        "Complete Site Visit Registration:",
        JSON.stringify(siteVisitData, null, 2)
      );

      // STEP 3: Success message (temporary)
      this.dispatchEvent(
        new ShowToastEvent({
          title: "Success",
          message: "Site Visit data collected successfully.",
          variant: "success"
        })
      );
    } catch (error) {
      console.error("Error submitting Site Visit:", error);

      this.dispatchEvent(
        new ShowToastEvent({
          title: "Error",
          message:
            error.body?.message || error.message || "Something went wrong.",
          variant: "error"
        })
      );
    } finally {
      this.isLoading = false;
    }
  }
}
