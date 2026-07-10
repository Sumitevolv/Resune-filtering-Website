class ResumeScreener {
    constructor() {
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.dropArea = document.getElementById('drop-area');
        this.fileInput = document.getElementById('file-input');
        this.analyzeBtn = document.getElementById('analyze-btn');
        this.fileNameSpan = document.getElementById('file-name');
        this.fileInfoDiv = document.getElementById('file-info');
        this.resultsContainer = document.getElementById('results-container');
        this.loadingIndicator = document.getElementById('loading');
        this.matchPercentage = document.getElementById('match-percentage');
        this.matchBar = document.getElementById('match-bar');
        this.matchedSkillsDiv = document.getElementById('matched-skills');
        this.experienceResult = document.getElementById('experience-result');
        this.suggestionsList = document.getElementById('suggest-list');
    }

    bindEvents() {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, this.preventDefaults, false);
        });

        this.dropArea.addEventListener('drop', this.handleDrop.bind(this), false);
        this.fileInput.addEventListener('change', this.handleFiles.bind(this), false);
        this.dropArea.addEventListener('click', () => this.fileInput.click());
        this.analyzeBtn.addEventListener('click', this.analyzeResume.bind(this));
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        this.handleFiles(files);
    }

    handleFiles(files) {
        files = files.target ? files.target.files : files;
        
        if (files.length > 0) {
            const file = files[0];
            this.fileNameSpan.textContent = file.name;
            this.fileInfoDiv.classList.remove('hidden');
            
            // Read file content
            const reader = new FileReader();
            reader.onload = (e) => {
                this.resumeText = e.target.result;
            };
            reader.readAsText(file);
        }
    }

    analyzeResume() {
        // Reset previous results
        this.resultsContainer.classList.add('hidden');
        this.loadingIndicator.classList.remove('hidden');

        // Simulate analysis with timeout
        setTimeout(() => {
            this.loadingIndicator.classList.add('hidden');
            this.resultsContainer.classList.remove('hidden');
            this.performScreening();
        }, 2000);
    }

    performScreening() {
        // Collect all job requirements
        const jobDescription = document.getElementById('job-description').value;
        const requiredExperience = document.getElementById('experience').value;
        const requiredEducation = document.getElementById('education').value;

        // Enhanced screening criteria
        const screeningCriteria = {
            technicalSkills: this.extractSkills(jobDescription, 'technical'),
            softSkills: this.extractSkills(jobDescription, 'soft'),
            industryKeywords: this.extractIndustryKeywords(jobDescription),
            requiredExperience: parseInt(requiredExperience) || 0,
            requiredEducation: requiredEducation,
            certifications: this.extractCertifications(jobDescription)
        };

        // Perform comprehensive matching
        const matchResults = this.comprehensiveMatch(screeningCriteria);

        // Update UI with results
        this.updateMatchPercentage(matchResults.overallMatchScore);
        this.displayDetailedMatches(matchResults);
        this.generateRecommendations(matchResults);
    }

    extractSkills(text, type) {
        const skillSets = {
            technical: [
                'javascript'
            ],
            soft: [
                'teamwork'
            ]
        };

        return skillSets[type].filter(skill => 
            text.toLowerCase().includes(skill.toLowerCase())
        );
    }

    extractIndustryKeywords(text) {
        const industryKeywords = [
            'agile', 'scrum', 'startup', 'enterprise', 
            'digital transformation', 'innovation', 
            'customer-centric', 'scalable solutions'
        ];

        return industryKeywords.filter(keyword => 
            text.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    extractCertifications(text) {
        const certList = [
            'aws certified', 'google cloud', 'project management professional',
            'scrum master', 'six sigma', 'cissp', 'pmp'
        ];

        return certList.filter(cert => 
            text.toLowerCase().includes(cert.toLowerCase())
        );
    }

    comprehensiveMatch(criteria) {
        // Simulate resume content matching
        const resumeText = this.resumeText || '';

        // Match calculation for each criteria
        const technicalSkillMatch = this.calculateSkillMatch(
            criteria.technicalSkills, 
            this.findMatchedSkills(resumeText, criteria.technicalSkills)
        );

        const softSkillMatch = this.calculateSkillMatch(
            criteria.softSkills, 
            this.findMatchedSkills(resumeText, criteria.softSkills)
        );

        const industryKeywordMatch = this.calculateSkillMatch(
            criteria.industryKeywords, 
            this.findMatchedSkills(resumeText, criteria.industryKeywords)
        );

        const experienceMatch = this.calculateExperienceMatch(
            criteria.requiredExperience, 
            resumeText
        );

        const educationMatch = this.calculateEducationMatch(
            criteria.requiredEducation, 
            resumeText
        );

        const certificationMatch = this.calculateSkillMatch(
            criteria.certifications, 
            this.findMatchedSkills(resumeText, criteria.certifications)
        );

        // Calculate overall match score
        const criteriaScores = [
            technicalSkillMatch, 
            softSkillMatch, 
            industryKeywordMatch,
            experienceMatch,
            educationMatch,
            certificationMatch
        ];

        const overallMatchScore = Math.round(
            criteriaScores.reduce((a, b) => a + b, 0) / criteriaScores.length
        );

        return {
            overallMatchScore,
            technicalSkillMatch,
            softSkillMatch,
            industryKeywordMatch,
            experienceMatch,
            educationMatch,
            certificationMatch,
            matchedTechnicalSkills: this.findMatchedSkills(resumeText, criteria.technicalSkills),
            matchedSoftSkills: this.findMatchedSkills(resumeText, criteria.softSkills),
            matchedIndustryKeywords: this.findMatchedSkills(resumeText, criteria.industryKeywords),
            matchedCertifications: this.findMatchedSkills(resumeText, criteria.certifications)
        };
    }

    findMatchedSkills(text, skillList) {
        return skillList.filter(skill => 
            text.toLowerCase().includes(skill.toLowerCase())
        );
    }

    calculateSkillMatch(requiredSkills, matchedSkills) {
        if (requiredSkills.length === 0) return 100;
        return Math.round((matchedSkills.length / requiredSkills.length) * 100);
    }

    calculateExperienceMatch(requiredYears, resumeText) {
        // Simple experience detection regex
        const expRegex = /(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?experience/i;
        const match = resumeText.match(expRegex);

        if (match) {
            const yearsOfExp = parseInt(match[1]);
            return yearsOfExp >= requiredYears 
                ? 100 
                : Math.round((yearsOfExp / requiredYears) * 100);
        }
        return 0;
    }

    calculateEducationMatch(requiredEducation, resumeText) {
        return resumeText.toLowerCase().includes(requiredEducation.toLowerCase()) 
            ? 100 
            : 0;
    }

    displayDetailedMatches(matchResults) {
        // Update skill matches
        this.matchedSkillsDiv.innerHTML = [
            ...matchResults.matchedTechnicalSkills,
            ...matchResults.matchedSoftSkills,
            ...matchResults.matchedIndustryKeywords,
            ...matchResults.matchedCertifications
        ].map(skill => 
            `<span class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mr-2 mb-2">${skill}</span>`
        ).join('');

        // Update experience result
        this.experienceResult.innerHTML = `
            <div class="grid grid-cols-2 gap-2">
                <div>Technical Skills Match: ${matchResults.technicalSkillMatch}%</div>
                <div>Soft Skills Match: ${matchResults.softSkillMatch}%</div>
                <div>Industry Keywords: ${matchResults.industryKeywordMatch}%</div>
                <div>Experience Match: ${matchResults.experienceMatch}%</div>
                <div>Education Match: ${matchResults.educationMatch}%</div>
                <div>Certifications Match: ${matchResults.certificationMatch}%</div>
            </div>
        `;
    }

    generateRecommendations(matchResults) {
        const recommendations = [];

        if (matchResults.technicalSkillMatch < 50) {
            recommendations.push('Consider enhancing technical skills');
        }
        if (matchResults.softSkillMatch < 50) {
            recommendations.push('Develop and highlight soft skills');
        }
        if (matchResults.experienceMatch < 50) {
            recommendations.push('Gain more relevant work experience');
        }
        if (matchResults.educationMatch === 0) {
            recommendations.push('Align education with job requirements');
        }

        this.suggestionsList.innerHTML = recommendations.map(rec => 
            `<li>${rec}</li>`
        ).join('');
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    new ResumeScreener();
});