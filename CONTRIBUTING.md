# Contributing to GM-Scraper

Thank you for considering contributing to GM-Scraper! This document provides guidelines for contributing to the project.

## 🤝 How to Contribute

### Reporting Bugs
1. Check if the bug has already been reported in [Issues](https://github.com/atreyakamat/GM-Scraper/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots (if applicable)
   - Browser version and OS

### Suggesting Features
1. Check existing feature requests
2. Create a new issue with tag `enhancement`
3. Describe the feature and its use case
4. Explain why it would be valuable

### Code Contributions

#### Setup Development Environment
```bash
git clone https://github.com/atreyakamat/GM-Scraper.git
cd GM-Scraper
```

#### Coding Standards
- Use ES6+ JavaScript
- Follow existing code style (2 spaces, semicolons)
- Add JSDoc comments for functions
- Keep functions small and focused
- Use meaningful variable names

#### Testing Checklist
- [ ] Extension loads without errors
- [ ] Scraping works on search results
- [ ] Scraping works on detail pages
- [ ] Auto-scrape toggles correctly
- [ ] Search/filter functions work
- [ ] CSV export produces valid file
- [ ] JSON export produces valid file
- [ ] No console errors

#### Pull Request Process
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Test thoroughly
5. Commit with clear messages: `git commit -m "Add feature: XYZ"`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request with:
   - Description of changes
   - Screenshots (if UI changes)
   - Testing notes
   - Related issues

### Code Review
- Be respectful and constructive
- Focus on the code, not the person
- Explain reasoning behind suggestions
- Be open to feedback

## 📝 Documentation
- Update README.md for new features
- Add JSDoc comments for new functions
- Update ROADMAP.md if working on planned features

## 🎨 Design Guidelines
- Follow existing UI patterns
- Maintain accessibility (ARIA labels, keyboard navigation)
- Use existing color scheme
- Test responsiveness

## 🐛 Priority Areas
1. **Extraction accuracy** - Improve DOM selectors
2. **Performance** - Optimize for large datasets
3. **Error handling** - Graceful failures
4. **Documentation** - Code comments and guides

## 📋 Good First Issues
Look for issues tagged with `good first issue` - these are beginner-friendly!

## 🙏 Recognition
All contributors will be acknowledged in the README.

## 📄 License
By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for making GM-Scraper better! 🚀
