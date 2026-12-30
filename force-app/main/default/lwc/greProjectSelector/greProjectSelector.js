import { LightningElement, api, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';
import getAvailableProjects from '@salesforce/apex/GREProjectSelector.getAvailableProjects';

export default class GreProjectSelector extends NavigationMixin(LightningElement) {
    @track projects = [];
    @api selectedProjectId;
    @track selectedProject = null;
    @track isLoading = true;
    @track errorMessage = '';

    connectedCallback() {
        this.selectedProjectId = '';
    }

    @wire(getAvailableProjects)
    wiredProjects({ error, data }) {
        this.isLoading = false;
        if (data) {
            this.projects = data.map((project) => ({
                ...project,
                label: project.Name + (project.City__c ? ' - ' + project.City__c : '')
            }));
        } else if (error) {
            console.error('Error loading projects:', error);
            this.errorMessage = 'Failed to load projects. Please try again.';
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'Failed to load projects. Please try again.',
                    variant: 'error',
                    mode: 'dismissable'
                })
            );
        }
    }

    handleProjectSelect(event) {
        const projectId = event.currentTarget.dataset.id;
        const project = this.projects.find((p) => p.Id === projectId);

        this.selectedProject = project;
        this.selectedProjectId = projectId;

        // Highlight the selected item visually
        this.projects.forEach((p) => {
            p.isSelected = p.Id === projectId;
        });
    }

    get hasSelection() {
        return this.selectedProjectId !== null && this.selectedProjectId !== undefined && this.selectedProjectId !== '';
    }

    get projectOptions() {
        return this.projects.map((p) => ({
            label: p.label,
            value: p.Id
        }));
    }
}
