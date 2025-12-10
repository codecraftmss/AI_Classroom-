"""
AI-powered text analysis module.
Analyzes spelling, grammar, formatting, wording, and code quality.
Uses offline NLP libraries for basic analysis.
"""

import re
from textblob import TextBlob


def detect_code_blocks(text):
    """
    Detect if text contains code blocks.
    
    Args:
        text: Input text
    
    Returns:
        tuple: (has_code: bool, code_blocks: list)
    """
    code_patterns = [
        r'def\s+\w+\s*\(',  # Python functions
        r'class\s+\w+',     # Class definitions
        r'import\s+\w+',    # Import statements
        r'function\s+\w+',  # JavaScript functions
        r'public\s+class',  # Java classes
        r'#include\s*<',    # C/C++ includes
        r'for\s*\(',        # For loops
        r'while\s*\(',      # While loops
        r'if\s*\(',         # If statements
    ]
    
    code_blocks = []
    has_code = False
    
    for pattern in code_patterns:
        matches = re.finditer(pattern, text, re.MULTILINE)
        for match in matches:
            has_code = True
            code_blocks.append({
                'pattern': pattern,
                'match': match.group(),
                'position': match.start()
            })
    
    return has_code, code_blocks


def analyze_spelling_grammar(text):
    """
    Analyze spelling and grammar using TextBlob.
    
    Args:
        text: Input text
    
    Returns:
        dict: {
            'spelling_score': int (0-100),
            'grammar_score': int (0-100),
            'issues': list of issues
        }
    """
    if not text or len(text.strip()) == 0:
        return {
            'spelling_score': 0,
            'grammar_score': 0,
            'issues': [{'type': 'error', 'message': 'No text to analyze'}]
        }
    
    blob = TextBlob(text)
    issues = []
    
    # Check spelling
    words = text.split()
    misspelled = []
    
    for word in words:
        word_clean = re.sub(r'[^\w]', '', word)
        if word_clean and len(word_clean) > 2:
            word_blob = TextBlob(word_clean)
            corrected = str(word_blob.correct())
            if corrected.lower() != word_clean.lower():
                misspelled.append({
                    'word': word_clean,
                    'suggestion': corrected
                })
                issues.append({
                    'type': 'spelling',
                    'message': f"Possible misspelling: '{word_clean}' → '{corrected}'",
                    'severity': 'medium'
                })
    
    # Calculate spelling score
    total_words = len(words)
    misspelled_count = len(misspelled)
    spelling_score = max(0, int(100 - (misspelled_count / max(total_words, 1) * 100)))
    
    # Grammar score (simplified - based on sentence structure)
    sentences = blob.sentences
    grammar_score = 80  # Base score
    
    if len(sentences) == 0:
        grammar_score = 50
        issues.append({
            'type': 'grammar',
            'message': 'No proper sentences detected',
            'severity': 'high'
        })
    
    # Check for very short sentences
    short_sentences = [s for s in sentences if len(s.words) < 3]
    if len(short_sentences) > len(sentences) * 0.3:
        grammar_score -= 10
        issues.append({
            'type': 'grammar',
            'message': 'Too many very short sentences',
            'severity': 'low'
        })
    
    return {
        'spelling_score': spelling_score,
        'grammar_score': grammar_score,
        'issues': issues
    }


def analyze_formatting(text):
    """
    Analyze document formatting and structure.
    
    Args:
        text: Input text
    
    Returns:
        dict: {
            'formatting_score': int (0-100),
            'issues': list of issues
        }
    """
    issues = []
    score = 100
    
    # Check for paragraphs
    paragraphs = text.split('\n\n')
    if len(paragraphs) < 2:
        score -= 15
        issues.append({
            'type': 'formatting',
            'message': 'Document should have multiple paragraphs for better readability',
            'severity': 'medium'
        })
    
    # Check for headings (simple heuristic)
    lines = text.split('\n')
    potential_headings = [line for line in lines if len(line) < 50 and line.isupper()]
    
    if len(potential_headings) == 0 and len(text) > 500:
        score -= 10
        issues.append({
            'type': 'formatting',
            'message': 'Consider adding section headings for longer documents',
            'severity': 'low'
        })
    
    # Check line length (too long lines are hard to read)
    long_lines = [line for line in lines if len(line) > 120]
    if len(long_lines) > len(lines) * 0.5:
        score -= 10
        issues.append({
            'type': 'formatting',
            'message': 'Some lines are too long. Consider breaking them for readability',
            'severity': 'low'
        })
    
    # Check for bullet points or lists
    has_lists = any(line.strip().startswith(('-', '*', '•', '1.', '2.')) for line in lines)
    if not has_lists and len(text) > 300:
        issues.append({
            'type': 'formatting',
            'message': 'Consider using bullet points or numbered lists where appropriate',
            'severity': 'info'
        })
    
    return {
        'formatting_score': max(0, score),
        'issues': issues
    }


def analyze_wording(text):
    """
    Analyze wording quality and readability.
    
    Args:
        text: Input text
    
    Returns:
        dict: {
            'wording_score': int (0-100),
            'issues': list of issues
        }
    """
    blob = TextBlob(text)
    issues = []
    score = 85  # Base score
    
    # Check for repetitive words
    words = [word.lower() for word in blob.words if len(word) > 3]
    word_freq = {}
    for word in words:
        word_freq[word] = word_freq.get(word, 0) + 1
    
    repetitive = [word for word, count in word_freq.items() if count > len(words) * 0.05]
    if repetitive:
        score -= 10
        issues.append({
            'type': 'wording',
            'message': f"Repetitive words detected: {', '.join(repetitive[:3])}",
            'severity': 'medium'
        })
    
    # Check average word length (complexity indicator)
    avg_word_length = sum(len(word) for word in blob.words) / max(len(blob.words), 1)
    
    if avg_word_length < 3:
        score -= 5
        issues.append({
            'type': 'wording',
            'message': 'Consider using more descriptive vocabulary',
            'severity': 'low'
        })
    
    # Check for passive voice (simplified)
    passive_indicators = ['was', 'were', 'been', 'being']
    passive_count = sum(1 for word in blob.words if word.lower() in passive_indicators)
    
    if passive_count > len(blob.words) * 0.1:
        score -= 5
        issues.append({
            'type': 'wording',
            'message': 'Consider using more active voice',
            'severity': 'info'
        })
    
    return {
        'wording_score': max(0, score),
        'issues': issues
    }


def analyze_code(text, code_blocks):
    """
    Analyze code quality (basic heuristics).
    
    TODO: Integrate with proper code linters (pylint, eslint, etc.)
    
    Args:
        text: Full text
        code_blocks: Detected code blocks
    
    Returns:
        dict: {
            'code_score': int (0-100),
            'issues': list of issues
        }
    """
    if not code_blocks:
        return {
            'code_score': 0,
            'issues': []
        }
    
    issues = []
    score = 80  # Base score for detected code
    
    # Check for comments
    has_comments = bool(re.search(r'#.*|//.*|/\*.*\*/', text))
    if not has_comments:
        score -= 10
        issues.append({
            'type': 'code',
            'message': 'Code should include comments for clarity',
            'severity': 'medium'
        })
    
    # Check for proper indentation (simplified)
    lines = text.split('\n')
    code_lines = [line for line in lines if line.strip() and not line.strip().startswith('#')]
    
    indented_lines = [line for line in code_lines if line.startswith((' ', '\t'))]
    if len(indented_lines) < len(code_lines) * 0.2:
        score -= 10
        issues.append({
            'type': 'code',
            'message': 'Code appears to lack proper indentation',
            'severity': 'high'
        })
    
    # Check for variable naming (camelCase or snake_case)
    variables = re.findall(r'\b[a-z_][a-z0-9_]*\b', text)
    single_char_vars = [v for v in variables if len(v) == 1 and v not in ['i', 'j', 'k', 'x', 'y']]
    
    if len(single_char_vars) > 5:
        score -= 5
        issues.append({
            'type': 'code',
            'message': 'Use descriptive variable names instead of single characters',
            'severity': 'low'
        })
    
    return {
        'code_score': max(0, score),
        'issues': issues
    }


def analyze_text(text):
    """
    Main analysis function that combines all analysis modules.
    
    Args:
        text: Input text to analyze
    
    Returns:
        dict: Complete analysis results
    """
    if not text or len(text.strip()) == 0:
        return {
            'spelling_score': 0,
            'grammar_score': 0,
            'formatting_score': 0,
            'wording_score': 0,
            'code_score': 0,
            'overall_score': 0,
            'issues': [{'type': 'error', 'message': 'No text content found', 'severity': 'high'}],
            'suggestions': [],
            'has_code': False,
            'word_count': 0
        }
    
    # Detect code
    has_code, code_blocks = detect_code_blocks(text)
    
    # Run all analyses
    spelling_grammar = analyze_spelling_grammar(text)
    formatting = analyze_formatting(text)
    wording = analyze_wording(text)
    code_analysis = analyze_code(text, code_blocks) if has_code else {'code_score': 0, 'issues': []}
    
    # Combine issues
    all_issues = (
        spelling_grammar['issues'] +
        formatting['issues'] +
        wording['issues'] +
        code_analysis['issues']
    )
    
    # Calculate overall score
    scores = [
        spelling_grammar['spelling_score'],
        spelling_grammar['grammar_score'],
        formatting['formatting_score'],
        wording['wording_score']
    ]
    
    if has_code:
        scores.append(code_analysis['code_score'])
    
    overall_score = int(sum(scores) / len(scores))
    
    # Generate suggestions
    suggestions = generate_suggestions(
        spelling_grammar['spelling_score'],
        formatting['formatting_score'],
        wording['wording_score'],
        has_code
    )
    
    # Word count
    word_count = len(text.split())
    
    return {
        'spelling_score': spelling_grammar['spelling_score'],
        'grammar_score': spelling_grammar['grammar_score'],
        'formatting_score': formatting['formatting_score'],
        'wording_score': wording['wording_score'],
        'code_score': code_analysis['code_score'],
        'overall_score': overall_score,
        'issues': all_issues,
        'suggestions': suggestions,
        'has_code': has_code,
        'word_count': word_count
    }


def generate_suggestions(spelling_score, formatting_score, wording_score, has_code):
    """
    Generate actionable suggestions based on scores.
    
    Args:
        spelling_score: Spelling score
        formatting_score: Formatting score
        wording_score: Wording score
        has_code: Whether document contains code
    
    Returns:
        list: List of suggestions
    """
    suggestions = []
    
    if spelling_score < 70:
        suggestions.append({
            'category': 'spelling',
            'suggestion': 'Review and correct spelling errors. Use a spell checker.',
            'priority': 'high'
        })
    
    if formatting_score < 70:
        suggestions.append({
            'category': 'formatting',
            'suggestion': 'Improve document structure with clear paragraphs and headings.',
            'priority': 'high'
        })
    
    if wording_score < 70:
        suggestions.append({
            'category': 'wording',
            'suggestion': 'Enhance vocabulary and reduce word repetition.',
            'priority': 'medium'
        })
    
    if has_code:
        suggestions.append({
            'category': 'code',
            'suggestion': 'Ensure code is well-commented and properly indented.',
            'priority': 'high'
        })
    
    suggestions.append({
        'category': 'general',
        'suggestion': 'Proofread your work before final submission.',
        'priority': 'medium'
    })
    
    return suggestions
