import { LightningElement,api, wire } from 'lwc';
// Import message service features required for subscribing and the message channel
import {subscribe,unsubscribe,APPLICATION_SCOPE,MessageContext} from 'lightning/messageService';
import selectedRecords from '@salesforce/messageChannel/SelectedRecords__c';
import getData from '@salesforce/apex/DataTableController.getData';
import getFieldLabel from '@salesforce/apex/FieldsLabelController.getFieldLabel';

export default class RecordTable extends LightningElement {

    objectName;
    limit;
    fields;

    columns
    dataSet

    subscription;

    @wire(MessageContext)
    messageContext;

    connectedCallback()
    {
        this.subscribeToMessageChannel();
    }

    subscribeToMessageChannel()
    {
        if(!this.subscription)
        {
            this.subscription = subscribe(this.messageContext, selectedRecords, (message)=>this.handleMessage(message),{scope : APPLICATION_SCOPE});
        }
        
    }

    handleMessage(message)
    {
        // Handle the message received from the message channel

        // Set the objectName and limit properties based on the message
        // If the user clicks reset button, removing the assigned values
        this.objectName = message.object ? message.object : null;
        this.limit = message.limit ? message.limit : null;
        this.fields = message.fields ? message.fields : null;

        // console.log('Object Name Received: ',this.objectName);
        // console.log('Limit Received: ',this.limit);
        // console.log('Fields Received: ',this.fields);

        if(this.objectName && this.limit && this.fields)
        {
            // Call the Apex method to get the records
            this.getRecordsForTable();
        }

        if(this.objectName && this.fields)
        {
            // Call the Apex method to get the records
            this.getHeaderNames();
        }
    }

    getRecordsForTable()
    {
        getData({ objectName: this.objectName, limitsize: this.limit, fields: this.fields })
            .then(result => {
                //console.log('Records Retrieved: ', result);
                this.dataSet = result;
            })
            .catch(error => {
                //console.error('Error retrieving records: ', error);
            });
    }

    getHeaderNames()
    {
        getFieldLabel({ objectApiName: this.objectName, fieldApiNames: this.fields })
            .then(result => {
                //console.log('Field Labels Retrieved: ', JSON.parse(result));
                this.columns = JSON.parse(result);
            })
            .catch(error => {
                //console.error('Error retrieving field labels: ', error);
            });
    }
}