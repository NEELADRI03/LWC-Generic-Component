import { LightningElement, track, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import selectedRecords from '@salesforce/messageChannel/SelectedRecords__c';
import getFieldValues from '@salesforce/apex/FieldsLabelController.getFieldValues';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

const OBJECT_OPTIONS = [
    {label : 'Account', value: 'Account'},
    {label : 'Contact', value: 'Contact'},
    {label : 'Opportunity', value: 'Opportunity'},
    {label : 'Case', value: 'Case'}
]

const LIMIT_OPTIONS = [
    {label : '5', value: '5'},
    {label : '10', value: '10'},
    {label : '15', value: '15'},
    {label : '20', value: '20'},
    {label : '25', value: '25'},
    {label : '30', value: '30'}
]
export default class RecordSelection extends LightningElement {
    objectOptions = OBJECT_OPTIONS;
    limitOptions = LIMIT_OPTIONS;

    parameters;
    fieldValues;
    selectedFieldValue=[];
    finalSelectedFieldValue=[];

    isFormValid=true;

    @wire(MessageContext)
    messageContext;

    handleChange(event)
    {
        const key = event.target.name;
        const value = event.target.value;
        //console.log('Key: ',key);
        //console.log('Value: ',value);

        // parameters = {object: 'Account', limit: '5'}
        this.parameters = {...this.parameters, [key]:value};
        //console.log('Parameters: ',this.parameters);

        if(key==='object')
        {
            // Clearing the previous selections
            this.finalSelectedFieldValue=[];
            this.parameters.fields=[];
            this.selectedFieldValue=[];
            //this.fieldValues=[];
        }

        if(this.parameters.object!=null)
        {
            // If the object is selected, show the checkbox div containing field options
            this.refs.checkboxDiv.classList.remove('slds-hide');
            this.getFieldValues();
        }
    }

    getFieldValues()
    {
        // Fetching the field values for the selected object
        getFieldValues({SobjectApiName : this.parameters.object}).
            then(result=>{
                //console.log('Field Values: ',JSON.parse(result));
                this.fieldValues = JSON.parse(result);
            }).catch(error=>{
                //console.error('Error fetching field values: ',error);
            });
    }

    handleReset()
    {
        // Selecting both the lightning-combobox elements.
        // It saves it in a list.
        let temp = this.template.querySelectorAll("lightning-combobox");

        // Iterating the list and clearing the selected values.
        temp.forEach(element=>{
            element.value = '';
        })

        // Setting the parameters null so that the data table refreshes/disappears
        this.parameters = {};
        this.fieldValues=[];
        this.refs.checkboxDiv.classList.add('slds-hide');
        // Publishing the message with empty parameters
        this.publishMessage();
    }

    handleSubmit()
    {
        this.isFormValid=true;
        // publishing the message.
        this.validateInput();

        if(this.isFormValid)
        {
            this.publishMessage();
        }
        
    }

    publishMessage()
    {
        publish(this.messageContext,selectedRecords, this.parameters);
        //console.log('Parameters published :', this.parameters);
    }

    get fieldOptions()
    {
        return this.fieldValues
    }

    handleFieldChange(event)
    {
        const value = event.detail.value;
        //console.log('Value Field: ', value);

        this.finalSelectedFieldValue=value;

        //this.fieldValues = value;
        //console.log('Field Values: ', this.finalSelectedFieldValue);

        this.parameters = {...this.parameters, fields: this.finalSelectedFieldValue};
        //console.log('Parameters after field change: ', this.parameters);
    }

    validateInput()
    {
        if(!this.parameters.object || this.parameters.object === '' || this.parameters.object === null)
        {
            this.isFormValid = false;
            this.displayToast('Required Fields Missing','warning','Object Field Cannot Be Empty')
        }
        if(!this.parameters.limit || this.parameters.limit === '' || this.parameters.limit === null)
        {
            this.isFormValid = false;
            this.displayToast('Required Fields Missing','warning','Limit Field Cannot Be Empty')
        }
        if(!this.parameters.fields || this.parameters.fields.length === 0)
        {
            this.isFormValid = false;
            this.displayToast('Required Fields Missing','warning','Please Select Atleast One Field')
        }
    }

    displayToast(title,variant,message)
    {
        const event = new ShowToastEvent({
            title: title,
            variant: variant,
            message: message
        });
        this.dispatchEvent(event);
    }
}