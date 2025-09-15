# CSV Format Validation Test Files

## Test 1: Wrong File Type (should show "Wrong File Type" error)
Create a file called `test.txt` with content:
```
Date,Description,Amount
2024-01-01,Grocery Store,-85.50
```

## Test 2: Missing Columns (should show "Missing Columns" error)
Create a file called `test-missing.csv` with content:
```
Date,Description
2024-01-01,Grocery Store
2024-01-02,Gas Station
```

## Test 3: Wrong Date Format (should show "Wrong Date Format" error)
Create a file called `test-date.csv` with content:
```
Date,Description,Amount
01/15/2024,Grocery Store,-85.50
2024-1-2,Gas Station,-45.00
```

## Test 4: Empty File (should show "Empty File" error)
Create a file called `test-empty.csv` with no content.

## Test 5: Invalid Amounts (should show "Invalid Data" error)
Create a file called `test-amount.csv` with content:
```
Date,Description,Amount
2024-01-01,Grocery Store,abc
2024-01-02,Gas Station,
```

## Test 6: Correct Format (should work)
Create a file called `test-correct.csv` with content:
```
Date,Description,Amount
2024-01-01,Grocery Store,-85.50
2024-01-02,Gas Station,-45.00
2024-01-03,Salary Deposit,3000.00
```
