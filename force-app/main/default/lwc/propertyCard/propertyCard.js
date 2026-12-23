import { LightningElement } from 'lwc';


export default class PropertyCard extends LightningElement {
    propertyName = 'Beautiful Villa';
    location = 'Beverly Hills, CA';
    price = '$2,500,000';


    handleViewDetails(){
        console.log('View Details button clicked for property:', this.propertyName);
        console.log('Location:', this.location);
        console.log('Price:', this.price);
        
    }
}