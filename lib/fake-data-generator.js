/**
 * FakeDataGenerator - Generates realistic test data for various field types
 */
class FakeDataGenerator {
  constructor() {
    // Phone format setting (will be loaded from storage)
    this.phoneFormat = '(###) ###-####'; // Default format

    this.firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
      'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica',
      'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
      'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
      'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle'
    ];

    this.lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
      'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White',
      'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
      'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green'
    ];

    this.cities = [
      'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
      'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
      'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis', 'Seattle',
      'Denver', 'Boston', 'Portland', 'Nashville', 'Atlanta', 'Miami', 'Detroit'
    ];

    this.states = [
      'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL',
      'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT',
      'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI',
      'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
    ];

    this.streets = [
      'Main', 'Oak', 'Pine', 'Maple', 'Cedar', 'Elm', 'Washington', 'Lake',
      'Hill', 'Park', 'River', 'Broadway', 'First', 'Second', 'Third', 'Fourth',
      'Lincoln', 'Madison', 'Jefferson', 'Franklin', 'Church', 'Spring', 'Sunset'
    ];

    this.streetTypes = ['St', 'Ave', 'Rd', 'Blvd', 'Dr', 'Ln', 'Way', 'Ct', 'Pl'];

    this.companies = [
      'Tech Corp', 'Global Industries', 'Digital Solutions', 'Innovation Labs',
      'Enterprise Systems', 'Data Dynamics', 'Cloud Services', 'Smart Solutions',
      'Future Tech', 'Alpha Systems', 'Beta Corporation', 'Gamma Industries'
    ];

    this.domains = ['example.com', 'test.com', 'demo.com', 'sample.com', 'mail.com'];

    this.loremWords = [
      'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
      'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
      'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud'
    ];
  }

  /**
   * Load settings from chrome.storage
   */
  async loadSettings() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
        const result = await chrome.storage.sync.get(['phoneFormat']);
        if (result.phoneFormat) {
          this.phoneFormat = result.phoneFormat;
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      // Continue with default format
    }
  }

  /**
   * Get random element from array
   */
  random(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Generate random integer between min and max (inclusive)
   */
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generate random first name
   */
  firstName() {
    return this.random(this.firstNames);
  }

  /**
   * Generate random last name
   */
  lastName() {
    return this.random(this.lastNames);
  }

  /**
   * Generate random full name
   */
  fullName() {
    return `${this.firstName()} ${this.lastName()}`;
  }

  /**
   * Generate random email address
   */
  email() {
    const first = this.firstName().toLowerCase();
    const last = this.lastName().toLowerCase();
    const domain = this.random(this.domains);
    const patterns = [
      `${first}.${last}@${domain}`,
      `${first}${last}@${domain}`,
      `${first}${this.randomInt(1, 999)}@${domain}`,
      `${first.charAt(0)}${last}@${domain}`
    ];
    return this.random(patterns);
  }

  /**
   * Generate random phone number using the configured format
   */
  phone() {
    // Use the configured format pattern (default: (###) ###-####)
    // Replace each # with a random digit
    return this.phoneFormat.replace(/#/g, () => this.randomInt(0, 9));
  }

  /**
   * Generate random street address
   */
  streetAddress() {
    const number = this.randomInt(1, 9999);
    const street = this.random(this.streets);
    const type = this.random(this.streetTypes);
    return `${number} ${street} ${type}`;
  }

  /**
   * Generate random city
   */
  city() {
    return this.random(this.cities);
  }

  /**
   * Generate random state code
   */
  state() {
    return this.random(this.states);
  }

  /**
   * Generate random ZIP code
   */
  zipCode() {
    return String(this.randomInt(10000, 99999));
  }

  /**
   * Generate random company name
   */
  company() {
    return this.random(this.companies);
  }

  /**
   * Generate random URL
   */
  url() {
    const domain = this.random(this.domains).replace('.com', '');
    return `https://www.${domain}.com`;
  }

  /**
   * Generate random username
   */
  username() {
    const first = this.firstName().toLowerCase();
    const last = this.lastName().toLowerCase();
    const patterns = [
      `${first}${last}`,
      `${first}.${last}`,
      `${first}_${last}`,
      `${first}${this.randomInt(1, 9999)}`
    ];
    return this.random(patterns);
  }

  /**
   * Generate random password
   */
  password() {
    const length = this.randomInt(12, 16);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  /**
   * Generate random date in YYYY-MM-DD format
   */
  date(yearRange = 30) {
    const year = new Date().getFullYear() - this.randomInt(18, yearRange);
    const month = String(this.randomInt(1, 12)).padStart(2, '0');
    const day = String(this.randomInt(1, 28)).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Generate random time in HH:MM format
   */
  time() {
    const hour = String(this.randomInt(0, 23)).padStart(2, '0');
    const minute = String(this.randomInt(0, 59)).padStart(2, '0');
    return `${hour}:${minute}`;
  }

  /**
   * Generate random number within optional min/max range
   */
  number(min = 1, max = 100) {
    return String(this.randomInt(min, max));
  }

  /**
   * Generate random text of specified word count
   */
  text(wordCount = 10) {
    const words = [];
    for (let i = 0; i < wordCount; i++) {
      words.push(this.random(this.loremWords));
    }
    return words.join(' ');
  }

  /**
   * Generate random color in hex format
   */
  color() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  }

  /**
   * Generate data based on field type or name
   */
  generateForField(fieldType, fieldName = '', attributes = {}) {
    const nameLower = fieldName.toLowerCase();

    // Check HTML5 input types first
    switch (fieldType) {
      case 'email':
        return this.email();
      case 'tel':
        return this.phone();
      case 'url':
        return this.url();
      case 'date':
        return this.date();
      case 'time':
        return this.time();
      case 'number':
        const min = attributes.min ? parseInt(attributes.min) : 1;
        const max = attributes.max ? parseInt(attributes.max) : 100;
        return this.number(min, max);
      case 'color':
        return this.color();
      case 'password':
        return this.password();
    }

    // Check field name patterns
    if (nameLower.includes('email') || nameLower.includes('e-mail')) {
      return this.email();
    }
    if (nameLower.includes('phone') || nameLower.includes('tel') || nameLower.includes('mobile')) {
      return this.phone();
    }
    if (nameLower.includes('first') && nameLower.includes('name')) {
      return this.firstName();
    }
    if (nameLower.includes('last') && nameLower.includes('name')) {
      return this.lastName();
    }
    if (nameLower.includes('name') && !nameLower.includes('user')) {
      return this.fullName();
    }
    if (nameLower.includes('username') || nameLower.includes('user')) {
      return this.username();
    }
    if (nameLower.includes('street') || nameLower.includes('address1') || nameLower.includes('address_1')) {
      return this.streetAddress();
    }
    if (nameLower.includes('city')) {
      return this.city();
    }
    if (nameLower.includes('state') || nameLower.includes('province')) {
      return this.state();
    }
    if (nameLower.includes('zip') || nameLower.includes('postal')) {
      return this.zipCode();
    }
    if (nameLower.includes('company') || nameLower.includes('organization')) {
      return this.company();
    }
    if (nameLower.includes('url') || nameLower.includes('website')) {
      return this.url();
    }
    if (nameLower.includes('date') || nameLower.includes('dob') || nameLower.includes('birth')) {
      return this.date();
    }
    if (nameLower.includes('age')) {
      return this.number(18, 80);
    }
    if (nameLower.includes('message') || nameLower.includes('comment') || nameLower.includes('description')) {
      return this.text(20);
    }

    // Default: return text
    return this.text(5);
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FakeDataGenerator;
}
