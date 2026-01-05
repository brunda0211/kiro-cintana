"""
Property-based tests for form submission Lambda function.

**Feature: ai-admissions-agent, Property 1: Form validation rejects empty required fields**
**Validates: Requirements 1.3**
"""

import pytest
from hypothesis import given, strategies as st
import json
from lambda_function import lambda_handler


# Strategy for generating form data with at least one empty required field
@st.composite
def form_data_with_empty_field(draw):
    """Generate form data with at least one required field empty."""
    required_fields = ['firstName', 'lastName', 'email', 'cellPhone', 'headquarters', 'programType']
    
    # Pick at least one field to make empty
    empty_field = draw(st.sampled_from(required_fields))
    
    # Generate data for all fields
    data = {
        'firstName': draw(st.text(min_size=0, max_size=50)) if 'firstName' != empty_field else '',
        'lastName': draw(st.text(min_size=0, max_size=50)) if 'lastName' != empty_field else '',
        'email': draw(st.emails()) if 'email' != empty_field else '',
        'cellPhone': draw(st.text(min_size=0, max_size=20)) if 'cellPhone' != empty_field else '',
        'headquarters': draw(st.text(min_size=0, max_size=100)) if 'headquarters' != empty_field else '',
        'programType': draw(st.text(min_size=0, max_size=50)) if 'programType' != empty_field else '',
        'homePhone': draw(st.one_of(st.none(), st.text(min_size=1, max_size=20)))
    }
    
    return data


@given(form_data=form_data_with_empty_field())
def test_form_validation_rejects_empty_required_fields(form_data):
    """
    Property 1: Form validation rejects empty required fields
    
    For any form submission, if any required field (firstName, lastName, email, 
    cellPhone, headquarters, programType) is empty, the validation should reject 
    the submission.
    
    **Validates: Requirements 1.3**
    """
    # Create API Gateway event
    event = {
        'body': json.dumps(form_data)
    }
    
    # Call Lambda handler
    response = lambda_handler(event, None)
    
    # Assert that the response indicates failure
    assert response['statusCode'] == 400, \
        f"Expected 400 status code for empty field, got {response['statusCode']}"
    
    body = json.loads(response['body'])
    assert body['success'] is False, \
        "Expected success=False for form with empty required field"
    assert 'Missing required fields' in body['message'], \
        f"Expected error message about missing fields, got: {body['message']}"


# Strategy for generating valid form data
@st.composite
def valid_form_data(draw):
    """Generate valid form data with all required fields populated."""
    return {
        'firstName': draw(st.text(min_size=1, max_size=50, alphabet=st.characters(whitelist_categories=('L',)))),
        'lastName': draw(st.text(min_size=1, max_size=50, alphabet=st.characters(whitelist_categories=('L',)))),
        'email': draw(st.emails()),
        'cellPhone': draw(st.text(min_size=10, max_size=20, alphabet=st.characters(whitelist_categories=('Nd',)))),
        'headquarters': draw(st.sampled_from(['Main Campus', 'North Campus', 'South Campus', 'Online'])),
        'programType': draw(st.sampled_from(['Undergraduate', 'Graduate', 'Certificate', 'Continuing Education'])),
        'homePhone': draw(st.one_of(st.none(), st.text(min_size=10, max_size=20, alphabet=st.characters(whitelist_categories=('Nd',)))))
    }


def test_valid_form_passes_validation():
    """
    Test that valid form data passes validation.
    Note: This test will fail without Salesforce credentials configured.
    """
    form_data = {
        'firstName': 'John',
        'lastName': 'Doe',
        'email': 'john.doe@example.com',
        'cellPhone': '1234567890',
        'headquarters': 'Main Campus',
        'programType': 'Undergraduate',
        'homePhone': '0987654321'
    }
    
    event = {
        'body': json.dumps(form_data)
    }
    
    # This will pass validation but may fail at Salesforce connection
    # That's expected without proper credentials
    response = lambda_handler(event, None)
    
    # Should not be a 400 (validation error)
    assert response['statusCode'] != 400, \
        "Valid form data should not return 400 validation error"


if __name__ == '__main__':
    # Run with: pytest test_form_validation.py -v
    # Or with hypothesis: pytest test_form_validation.py -v --hypothesis-show-statistics
    pytest.main([__file__, '-v', '--hypothesis-show-statistics'])
